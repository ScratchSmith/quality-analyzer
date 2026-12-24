// Copyright (C) 2026 ScratchSmith - SPDX-License-Identifier: GPL-3.0-or-later
// Quality Analyzer (ScratchSmith). Ventana: aloja la interfaz (carpeta ui) y lanza el motor (carpeta engine).
// Solo lee los archivos de música; lo temporal va a %TEMP% y se borra al cerrar.
using System;
using System.Collections;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Globalization;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("Quality Analyzer")]
[assembly: AssemblyProduct("Quality Analyzer")]
[assembly: AssemblyCompany("ScratchSmith")]
[assembly: AssemblyVersion("0.5.1.0")]

static class Program
{
    [STAThread]
    static void Main(string[] args)
    {
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
#if TEST
        Application.Run(new MainForm(args));
#else
        // El instalador mira este nombre para avisar si el programa está abierto
        using (new Mutex(false, "ScratchSmithQualityAnalyzer")) Application.Run(new MainForm(args));
#endif
    }
}

class Job
{
    public string Mode, Id;
    public string[] Args;
    public int Gen;
}

class MainForm : Form
{
    const string UiHost = "https://ui.qualityanalyzer.example/", MediaHost = "media.qualityanalyzer.example";
    static readonly HashSet<string> Ext = new HashSet<string>(StringComparer.OrdinalIgnoreCase) {
        ".mp3", ".wav", ".flac", ".m4a", ".aac", ".aif", ".aiff", ".ogg", ".opus", ".wma", ".alac", ".wv", ".ape" };

    readonly WebView2 web = new WebView2();
    readonly JavaScriptSerializer json = new JavaScriptSerializer { MaxJsonLength = int.MaxValue };
    readonly string appDir = AppDomain.CurrentDomain.BaseDirectory;
    readonly string dataDir, tmpDir, settingsFile;
    readonly string[] startArgs;
    Dictionary<string, object> settings = new Dictionary<string, object>();

    readonly object gate = new object();
    readonly Queue<Job> queue = new Queue<Job>();
    readonly Dictionary<Process, string> running = new Dictionary<Process, string>();
    int workers, gen, mediaGen, compareGen;
    readonly int maxWorkers = Math.Max(1, Math.Min(4, Environment.ProcessorCount / 2));

    [DllImport("dwmapi.dll")] static extern int DwmSetWindowAttribute(IntPtr h, int a, ref int v, int s);

    public MainForm(string[] args)
    {
        startArgs = args;
        dataDir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "ScratchSmith", "QualityAnalyzer");
#if TEST
        dataDir = Environment.GetEnvironmentVariable("QA_DATA");
#endif
        Directory.CreateDirectory(dataDir);
        settingsFile = Path.Combine(dataDir, "settings.json");
        string tmpRoot = Path.Combine(Path.GetTempPath(), "ScratchSmith-QualityAnalyzer");
        CleanOldTemp(tmpRoot);
        tmpDir = Path.Combine(tmpRoot, Process.GetCurrentProcess().Id.ToString());
        Directory.CreateDirectory(tmpDir);
        try { settings = json.Deserialize<Dictionary<string, object>>(File.ReadAllText(settingsFile)) ?? settings; } catch { }

        Text = "Quality Analyzer";
        BackColor = Color.FromArgb(0x16, 0x16, 0x1D);
        AutoScaleMode = AutoScaleMode.None;
        float k; using (Graphics g = CreateGraphics()) k = g.DpiX / 96f;
        Rectangle area = Screen.PrimaryScreen.WorkingArea;
        ClientSize = new Size(Math.Min((int)(1240 * k), area.Width - 40), Math.Min((int)(780 * k), area.Height - 60));
        MinimumSize = new Size(Math.Min((int)(980 * k), area.Width), Math.Min((int)(660 * k), area.Height));
        StartPosition = FormStartPosition.CenterScreen;
        try { Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch { }
#if TEST
        StartPosition = FormStartPosition.Manual; Location = new Point(-6000, 0); ShowInTaskbar = false;
        ClientSize = new Size(1240, 780);
#endif
        web.Dock = DockStyle.Fill;
        web.DefaultBackgroundColor = BackColor;
        Controls.Add(web);
        Load += async delegate { await StartWeb(); };
        FormClosed += delegate { Shutdown(); };
    }
#if TEST
    protected override bool ShowWithoutActivation { get { return true; } }
    protected override CreateParams CreateParams { get { CreateParams p = base.CreateParams; p.ExStyle |= 0x08000000; return p; } }
#endif

    protected override void OnHandleCreated(EventArgs e)
    {
        base.OnHandleCreated(e);
        int on = 1; try { DwmSetWindowAttribute(Handle, 20, ref on, 4); } catch { }
    }

    static void CleanOldTemp(string root)
    {
        if (!Directory.Exists(root)) return;
        foreach (string d in Directory.GetDirectories(root))
        {
            int pid; if (!int.TryParse(Path.GetFileName(d), out pid)) continue;
            bool alive = false;
            try { using (Process p = Process.GetProcessById(pid)) alive = p.ProcessName == Process.GetCurrentProcess().ProcessName && pid != Process.GetCurrentProcess().Id; } catch { }
            if (!alive) try { Directory.Delete(d, true); } catch { }
        }
    }

    async Task StartWeb()
    {
        try
        {
            string extra = "--autoplay-policy=no-user-gesture-required";
#if TEST
            extra += " --mute-audio";
#endif
            CoreWebView2Environment env = await CoreWebView2Environment.CreateAsync(null, Path.Combine(dataDir, "WebView2"),
                new CoreWebView2EnvironmentOptions(extra));
            await web.EnsureCoreWebView2Async(env);
        }
        catch (Exception ex)
        {
            bool es = CultureInfo.CurrentUICulture.TwoLetterISOLanguageName == "es";
            MessageBox.Show((es ? "No se pudo abrir la ventana. Hace falta Microsoft Edge WebView2 Runtime.\n\n"
                                : "The window could not open. Microsoft Edge WebView2 Runtime is required.\n\n") + ex.Message, Text);
            Close(); return;
        }
        CoreWebView2 c = web.CoreWebView2;
        c.Settings.AreDefaultContextMenusEnabled = false;
        c.Settings.IsStatusBarEnabled = false;
        c.Settings.IsZoomControlEnabled = false;
        c.Settings.AreBrowserAcceleratorKeysEnabled = false;
        c.Settings.AreDevToolsEnabled = false;
        c.SetVirtualHostNameToFolderMapping(new Uri(UiHost).Host, Path.Combine(appDir, "ui"), CoreWebView2HostResourceAccessKind.Allow);
        c.SetVirtualHostNameToFolderMapping(MediaHost, tmpDir, CoreWebView2HostResourceAccessKind.Allow);
        c.NavigationStarting += delegate(object s, CoreWebView2NavigationStartingEventArgs e) { if (!e.Uri.StartsWith(UiHost)) e.Cancel = true; };
        c.NewWindowRequested += delegate(object s, CoreWebView2NewWindowRequestedEventArgs e) { e.Handled = true; };
        c.WebMessageReceived += OnMessage;
#if TEST
        c.NavigationCompleted += async delegate { await c.ExecuteScriptAsync(File.ReadAllText(Environment.GetEnvironmentVariable("QA_SCRIPT"))); };
#endif
        c.Navigate(UiHost + "index.html");
    }

    // ---------- Mensajes de la interfaz ----------
    static string Str(Dictionary<string, object> m, string k) { object v; return m.TryGetValue(k, out v) && v != null ? Convert.ToString(v, CultureInfo.InvariantCulture) : ""; }

    void Send(object o) { SendRaw(json.Serialize(o)); }
    void SendRaw(string s)
    {
        if (IsDisposed || !IsHandleCreated) return;
        try { BeginInvoke((Action)delegate { if (web.CoreWebView2 != null) web.CoreWebView2.PostWebMessageAsJson(s); }); } catch (InvalidOperationException) { }
    }

    void OnMessage(object sender, CoreWebView2WebMessageReceivedEventArgs e)
    {
        if (!e.Source.StartsWith(UiHost)) return;
        Dictionary<string, object> m = json.Deserialize<Dictionary<string, object>>(e.WebMessageAsJson);
        switch (Str(m, "cmd"))
        {
            case "init":
                Send(new { type = "init", version = Assembly.GetExecutingAssembly().GetName().Version.ToString(3), settings = settings, system = CultureInfo.CurrentUICulture.TwoLetterISOLanguageName });
                if (startArgs.Length > 0) AddPaths(startArgs);
                break;
            case "settings":
                foreach (string k in new[] { "lang", "volume" }) if (m.ContainsKey(k)) settings[k] = m[k];
                SaveSettings(); break;
            // Los cuadros de diálogo se abren fuera del aviso de WebView2, que no admite bucles anidados
            case "add": Later(delegate { string[] f = Pick(true, Str(m, "title")); if (f != null) AddPaths(f); }); break;
            case "folder": Later(delegate { PickFolder(Str(m, "title")); }); break;
            case "pick": Later(delegate { string[] f = Pick(false, Str(m, "title")); if (f != null) Send(new { type = "slot", slot = Str(m, "slot"), path = f[0] }); }); break;
            case "save": Later(delegate { SaveReport(Str(m, "text"), Str(m, "name")); }); break;
            case "drop":
                List<string> paths = new List<string>();
                foreach (object o in e.AdditionalObjects) { CoreWebView2File f = o as CoreWebView2File; if (f != null) paths.Add(f.Path); }
                if (Str(m, "slot") != "") { if (paths.Count > 0) Send(new { type = "slots", slot = Str(m, "slot"), paths = paths }); }
                else AddPaths(paths.ToArray());
                break;
#if TEST
            case "test-paths": AddPaths((string[])((ArrayList)m["paths"]).ToArray(typeof(string))); break;
            case "test-shot": TestShot(Str(m, "file")); break;
            case "test-log": File.AppendAllText(Environment.GetEnvironmentVariable("QA_LOG"), Str(m, "text") + "\r\n"); break;
            case "test-end": Later(Close); break;
#endif
            case "analyze": Enqueue(m); break;
            case "media": StartMedia(Str(m, "id"), Str(m, "path")); break;
            case "compare":
                Kill("compare"); int g = ++compareGen;
                RunAlone(new Job { Mode = "compare", Id = g.ToString(), Args = new[] { Str(m, "a"), Str(m, "b") } }, delegate { return g == compareGen; }); break;
            case "stop": case "clear":
                lock (gate) { gen++; queue.Clear(); }
                Kill("analyze");
                if (Str(m, "cmd") == "clear") { mediaGen++; Kill("media"); }
                break;
            case "feedback": Later(delegate { Feedback(Str(m, "place"), Str(m, "lang"), Str(m, "text")); }); break;
            case "reveal":
                if (File.Exists(Str(m, "path"))) Process.Start("explorer.exe", "/select,\"" + Str(m, "path") + "\""); break;
        }
    }

    // Copia el resumen y abre la página elegida en el navegador. Solo estas direcciones; no se envía nada desde aquí
    void Feedback(string place, string lang, string text)
    {
        string url = place == "github" ? "https://github.com/ScratchSmith/quality-analyzer/issues/new?template=" + (lang == "es" ? "1-algo-no-cuadra.yml" : "3-something-off.yml")
            : place == "instagram" ? "https://www.instagram.com/scratch.smith/" : place == "x" ? "https://x.com/ScratchSmith_" : null;
        if (url == null) return;
        bool ok = true;
        text = text.Replace("\r\n", "\n").Replace("\n", "\r\n");
#if TEST
        File.AppendAllText(Environment.GetEnvironmentVariable("QA_LOG"), "ABRE " + url + "\r\n");
        ok = text != "sin portapapeles";
#else
        try { Clipboard.SetDataObject(text, true, 10, 50); } catch (ExternalException) { ok = false; }
        if (ok) try { Process.Start(url); } catch (System.ComponentModel.Win32Exception) { }
#endif
        Send(new { type = "feedback", place = place, ok = ok });
    }

    void Later(Action a) { BeginInvoke(a); }

    void SaveSettings() { try { File.WriteAllText(settingsFile, json.Serialize(settings)); } catch { } }

    string LastFolder { get { string f = Str(settings, "folder"); return Directory.Exists(f) ? f : Environment.GetFolderPath(Environment.SpecialFolder.MyMusic); } }

    string[] Pick(bool many, string title)
    {
        using (OpenFileDialog d = new OpenFileDialog { Multiselect = many, Title = title, InitialDirectory = LastFolder })
        {
            d.Filter = "Audio|*" + string.Join(";*", new List<string>(Ext).ToArray()) + (many ? ";*.m3u8;*.m3u" : "");
            if (d.ShowDialog(this) != DialogResult.OK) return null;
            settings["folder"] = Path.GetDirectoryName(d.FileNames[0]); SaveSettings();
            return d.FileNames;
        }
    }

    void PickFolder(string title)
    {
        using (FolderBrowserDialog d = new FolderBrowserDialog { Description = title, SelectedPath = LastFolder, ShowNewFolderButton = false })
        {
            if (d.ShowDialog(this) != DialogResult.OK) return;
            settings["folder"] = d.SelectedPath; SaveSettings();
            AddPaths(new[] { d.SelectedPath });
        }
    }

    void SaveReport(string text, string name)
    {
        using (SaveFileDialog d = new SaveFileDialog { Filter = "CSV|*.csv", FileName = name, InitialDirectory = Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory) })
        {
            if (d.ShowDialog(this) != DialogResult.OK) return;
            try { File.WriteAllText(d.FileName, text, new UTF8Encoding(true)); Send(new { type = "saved", ok = true }); }
            catch (Exception ex) { Send(new { type = "saved", ok = false, detail = ex.Message }); }
        }
    }

    // ---------- Añadir música ----------
    int nextId;
    void AddPaths(string[] paths)
    {
        Task.Run(delegate
        {
            List<string> found = new List<string>();
            foreach (string p in paths) Collect(p, found);
            List<object> list = new List<object>();
            foreach (string p in found) list.Add(new { id = Interlocked.Increment(ref nextId).ToString(), path = p });
            Send(new { type = "files", files = list });
        });
    }

    static void Collect(string p, List<string> found)
    {
        try
        {
            if (Directory.Exists(p))
            {
                string[] files = Directory.GetFiles(p); Array.Sort(files, StringComparer.CurrentCultureIgnoreCase);
                foreach (string f in files) if (Ext.Contains(Path.GetExtension(f))) found.Add(f);
                foreach (string d in Directory.GetDirectories(p))
                    if ((File.GetAttributes(d) & FileAttributes.ReparsePoint) == 0) Collect(d, found);
            }
            else if (p.EndsWith(".m3u8", StringComparison.OrdinalIgnoreCase) || p.EndsWith(".m3u", StringComparison.OrdinalIgnoreCase))
            {
                foreach (string l in File.ReadAllLines(p, p.EndsWith("8") ? Encoding.UTF8 : Encoding.Default))
                {
                    string t = l.Trim(); if (t == "" || t[0] == '#') continue;
                    try { t = Path.GetFullPath(Path.Combine(Path.GetDirectoryName(p), t)); } catch { continue; }
                    if (Ext.Contains(Path.GetExtension(t)) && File.Exists(t)) found.Add(t);
                }
            }
            else if (Ext.Contains(Path.GetExtension(p)) && File.Exists(p)) found.Add(Path.GetFullPath(p));
        }
        catch (UnauthorizedAccessException) { }
        catch (IOException) { }
    }

    // ---------- Motor ----------
    // La interfaz confirma qué archivos quiere (descarta repetidos) con "analyze"
    void Enqueue(Dictionary<string, object> m)
    {
        lock (gate)
        {
            foreach (object o in (ArrayList)m["files"])
            {
                Dictionary<string, object> f = (Dictionary<string, object>)o;
                queue.Enqueue(new Job { Mode = "analyze", Id = Str(f, "id"), Args = new[] { Str(f, "path") }, Gen = gen });
            }
            while (workers < maxWorkers && workers < queue.Count) { workers++; Task.Factory.StartNew(Work, TaskCreationOptions.LongRunning); }
        }
    }

    void Work()
    {
        while (true)
        {
            Job j;
            lock (gate) { if (queue.Count == 0) { workers--; return; } j = queue.Dequeue(); }
            string r = Run(j, delegate { lock (gate) return j.Gen == gen; });
            bool current; lock (gate) current = j.Gen == gen;
            if (current) SendRaw("{\"type\":\"result\",\"id\":" + json.Serialize(j.Id) + ",\"data\":" + r + "}");
        }
    }

    void RunAlone(Job j, Func<bool> current)
    {
        Task.Factory.StartNew(delegate
        {
            string r = Run(j, current);
            if (current()) SendRaw("{\"type\":\"" + j.Mode + "\",\"id\":" + json.Serialize(j.Id) + ",\"data\":" + r + "}");
        }, TaskCreationOptions.LongRunning);
    }

    void StartMedia(string id, string path)
    {
        Kill("media"); int g = ++mediaGen;
        string dir = Path.Combine(tmpDir, "m" + g);
        Directory.CreateDirectory(dir);
        Task.Factory.StartNew(delegate
        {
            // Solo se guarda el audio del tema que se está viendo
            foreach (string d in Directory.GetDirectories(tmpDir)) if (d != dir) try { Directory.Delete(d, true); } catch { }
            string r = Run(new Job { Mode = "media", Id = id, Args = new[] { path, dir } }, delegate { return g == mediaGen; });
            if (g == mediaGen) SendRaw("{\"type\":\"media\",\"id\":" + json.Serialize(id) + ",\"base\":\"https://" + MediaHost + "/m" + g + "/\",\"data\":" + r + "}");
        }, TaskCreationOptions.LongRunning);
    }

    const string Failed = "{\"type\":\"error\",\"code\":\"failed\"}";

    string Run(Job j, Func<bool> current)
    {
        string exe = Path.Combine(appDir, "engine", "engine.exe"), args = "";
        if (!File.Exists(exe)) { exe = "py.exe"; args = "-3 \"" + Path.Combine(appDir, "engine", "engine.py") + "\" "; }
        args += j.Mode; foreach (string a in j.Args) args += " \"" + a.TrimEnd('\\') + "\"";
        ProcessStartInfo i = new ProcessStartInfo(exe, args) { UseShellExecute = false, CreateNoWindow = true, RedirectStandardOutput = true,
            RedirectStandardError = true, StandardOutputEncoding = Encoding.UTF8 };
        Process p = null;
        try
        {
            lock (gate)
            {
                if (!current()) return Failed;
                p = Process.Start(i); running[p] = j.Mode;
            }
            try { p.PriorityClass = j.Mode == "analyze" ? ProcessPriorityClass.BelowNormal : ProcessPriorityClass.Normal; } catch { }
            p.BeginErrorReadLine();
            string line = null, l;
            while ((l = p.StandardOutput.ReadLine()) != null) if (l.StartsWith("{")) line = l;
            p.WaitForExit();
            return line ?? Failed;
        }
        catch (System.ComponentModel.Win32Exception) { return "{\"type\":\"error\",\"code\":\"no_engine\"}"; }
        catch { return Failed; }
        finally { if (p != null) { lock (gate) running.Remove(p); p.Dispose(); } }
    }

    void Kill(string mode)
    {
        lock (gate) foreach (KeyValuePair<Process, string> r in running) if (mode == null || r.Value == mode) try { r.Key.Kill(); } catch { }
    }

    void Shutdown()
    {
        lock (gate) { gen++; queue.Clear(); }
        mediaGen++; compareGen++; Kill(null);
        try { web.Dispose(); } catch { }
        for (int n = 0; n < 10 && Directory.Exists(tmpDir); n++) { try { Directory.Delete(tmpDir, true); } catch { Thread.Sleep(100); } }
    }
#if TEST
    async void TestShot(string file)
    {
        using (FileStream s = File.Create(file)) await web.CoreWebView2.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png, s);
        Send(new { type = "shot" });
    }
#endif
}
