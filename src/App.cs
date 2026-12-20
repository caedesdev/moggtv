// ─────────────────────────────────────────────────────────────────────────────
//  MoggTV – schlanker Desktop-Client für ome.tv
//  WinForms + Microsoft Edge WebView2. Kompiliert mit dem in Windows
//  enthaltenen C#-Compiler (C# 5) – siehe build.ps1.
//  Die Mod selbst (Menü, Dark Mode, Streamer-Modus, Widgets …) steckt in mod.js.
// ─────────────────────────────────────────────────────────────────────────────
using System;
using System.Collections;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Globalization;
using System.IO;
using System.Reflection;
using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("MoggTV")]
[assembly: AssemblyDescription("Desktop-Client für ome.tv mit Mod-Menü, Dark Mode und Streamer-Modus")]
[assembly: AssemblyProduct("MoggTV")]
[assembly: AssemblyVersion("1.4.4.0")]
[assembly: AssemblyFileVersion("1.4.4.0")]
[assembly: AssemblyInformationalVersion("1.4.4")]

namespace MoggTV
{
    static class App
    {
        public const string Name = "MoggTV";
        public const string Version = "1.4.4";
        public const string StartUrl = "https://ome.tv/";
        const string SdkVersion = "1.0.4402.50";

        public static readonly Color DarkBg = Color.FromArgb(14, 14, 18);
        public static string DataDir;
        public static string CustomDataArg;

        static readonly Dictionary<string, Assembly> loaded = new Dictionary<string, Assembly>();

        [STAThread]
        static void Main(string[] args)
        {
            CleanUpdateFiles();
            DataDir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), Name);
            AppDomain.CurrentDomain.AssemblyResolve += ResolveEmbedded;

            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            try
            {
                int waitPid = 0;
                foreach (string a in args)   // --data=ORDNER: eigener Datenordner (z. B. portabel oder zum Testen)
                {
                    if (a.StartsWith("--data=", StringComparison.OrdinalIgnoreCase) && a.Length > 7)
                    {
                        CustomDataArg = a.Substring(7).Trim('"');
                        DataDir = Path.GetFullPath(CustomDataArg);
                    }
                    else if (a.StartsWith("--wait-pid=", StringComparison.OrdinalIgnoreCase) && a.Length > 11)
                    {
                        int.TryParse(a.Substring(11), out waitPid);
                    }
                }
                if (waitPid > 0)
                {
                    try
                    {
                        Process p = Process.GetProcessById(waitPid);
                        p.WaitForExit(3000);
                    }
                    catch { }
                }
                Directory.CreateDirectory(DataDir);
            }
            catch (Exception ex) { Fail(new Exception("Datenordner geht nicht: " + DataDir + "\n" + ex.Message)); return; }
            Application.ThreadException += (s, e) => Fail(e.Exception);
            Run(args);
        }

        // Eigene Methode, damit die WebView2-Typen erst nach dem AssemblyResolve-Hook geladen werden.
        [MethodImpl(MethodImplOptions.NoInlining)]
        static void Run(string[] args)
        {
            try
            {
                PrepareLoader();
            Application.Run(new MainForm(Array.IndexOf(args, "--devtools") >= 0));
            }
            catch (Exception ex) { Fail(ex); }
        }

        static void CleanUpdateFiles()
        {
            try
            {
                string exe = Application.ExecutablePath;
                foreach (string ext in new[] { ".old", ".new" })
                {
                    string f = exe + ext;
                    if (!File.Exists(f)) continue;
                    try { File.Delete(f); }
                    catch
                    {
                        System.Threading.Thread.Sleep(350);
                        try { File.Delete(f); } catch { }
                    }
                }
            }
            catch { }
        }

        // Die WebView2-DLLs stecken als Ressourcen in der EXE → MoggTV bleibt eine einzige Datei.
        static Assembly ResolveEmbedded(object sender, ResolveEventArgs e)
        {
            string name = new AssemblyName(e.Name).Name;
            lock (loaded)
            {
                Assembly asm;
                if (loaded.TryGetValue(name, out asm)) return asm;
                byte[] bytes = Resource("lib." + name + ".dll");
                if (bytes == null) return null;
                asm = Assembly.Load(bytes);
                loaded[name] = asm;
                return asm;
            }
        }

        // WebView2Loader.dll ist nativ und muss als Datei existieren → einmalig in den Datenordner.
        static void PrepareLoader()
        {
            byte[] dll = Resource("lib.WebView2Loader.dll");
            if (dll == null) return;
            string dir = Path.Combine(Path.Combine(DataDir, "runtime"), SdkVersion);
            string path = Path.Combine(dir, "WebView2Loader.dll");
            try
            {
                if (!File.Exists(path) || new FileInfo(path).Length != dll.Length)
                {
                    Directory.CreateDirectory(dir);
                    File.WriteAllBytes(path, dll);
                }
            }
            catch (IOException) { }   // wird gerade von einer zweiten Instanz benutzt
            CoreWebView2Environment.SetLoaderDllFolderPath(dir);
        }

        public static byte[] Resource(string name)
        {
            using (Stream s = typeof(App).Assembly.GetManifestResourceStream(name))
            {
                if (s == null) return null;
                using (MemoryStream ms = new MemoryStream()) { s.CopyTo(ms); return ms.ToArray(); }
            }
        }

        public static Icon AppIcon()
        {
            byte[] ico = Resource("app.ico");
            return ico != null ? new Icon(new MemoryStream(ico)) : null;
        }

        // Externe Links im Standardbrowser öffnen – nur http(s) und mailto.
        public static void OpenExternal(string url)
        {
            Uri u;
            if (!Uri.TryCreate(url ?? "", UriKind.Absolute, out u)) return;
            if (u.Scheme != Uri.UriSchemeHttps && u.Scheme != Uri.UriSchemeHttp && u.Scheme != Uri.UriSchemeMailto) return;
            try { Process.Start(new ProcessStartInfo(u.AbsoluteUri) { UseShellExecute = true }); } catch { }
        }

        // Windows-Datenschutzseite für Kamera bzw. Mikrofon öffnen (nur diese beiden Seiten).
        public static void OpenPrivacySettings(string page)
        {
            string uri = page == "camera" ? "ms-settings:privacy-webcam" : page == "microphone" ? "ms-settings:privacy-microphone" : null;
            if (uri == null) return;
            try { Process.Start(new ProcessStartInfo(uri) { UseShellExecute = true }); } catch { }
        }

        public static void Fail(Exception ex)
        {
            MessageBox.Show("Da ist etwas schiefgelaufen:\n\n" + ex.Message, Name, MessageBoxButtons.OK, MessageBoxIcon.Error);
        }
    }

    // ─────────────────────────────────────────────────────────────────────
    //  Hauptfenster
    // ─────────────────────────────────────────────────────────────────────
    sealed class MainForm : Form
    {
        static readonly string[] HiddenMenuItems =
        {
            "back", "forward", "reload", "saveAs", "print", "createQrCode", "share", "webCapture",
            "openLinkInNewWindow", "saveLinkAs", "saveImageAs", "saveMediaAs", "copyImageLocation",
            "loop", "showAllControls"
        };

        // Hier legt ome.tv Login-Cookies ab; reine Sitzungs-Cookies machen wir dauerhaft ("eingeloggt bleiben").
        static readonly string[] CookieSites = { "https://ome.tv/", "https://api.ometv.chat/" };

        static readonly string[] TrackerFilters =
        {
            "*://*.googletagmanager.com/*", "*://*.google-analytics.com/*", "*://*.analytics.google.com/*",
            "*://*.doubleclick.net/*", "*://static.cloudflareinsights.com/*"
        };

        readonly WebView2 web = new WebView2();
        readonly Settings settings = Settings.Load();
        readonly bool devtools;
        readonly System.Windows.Forms.Timer cookieTimer = new System.Windows.Forms.Timer();
        readonly HashSet<Keys> keysDown = new HashSet<Keys>();
        readonly List<PendingPerm> pendingPerms = new List<PendingPerm>();
        int permId;
        string sessionAccess = "";   // "allow"/"deny" aus "Nur diesmal"/"Ablehnen" – gilt, bis MoggTV geschlossen wird
        CoreWebView2Environment env;
        CoreWebView2 core;
        string modJs, scriptId;
        bool scriptBusy, scriptDirty, trackersBlocked;
        bool fullscreen;
        FormWindowState fsState;
        Rectangle fsBounds;

        public MainForm(bool devtools)
        {
            this.devtools = devtools;
            Text = App.Name;
            Icon = App.AppIcon();
            AutoScaleMode = AutoScaleMode.None;
            BackColor = Dark ? App.DarkBg : Color.White;
            web.Dock = DockStyle.Fill;
            web.DefaultBackgroundColor = BackColor;
            Controls.Add(web);
            // F-Tasten (Menü, Hotkeys) erreichen die Mod so auch, wenn ein iframe der Seite den Fokus hat.
            web.KeyDown += (s, e) => ForwardKey(e.KeyCode, e.Modifiers, !keysDown.Add(e.KeyCode));
            web.KeyUp += (s, e) => keysDown.Remove(e.KeyCode);
            Deactivate += (s, e) => keysDown.Clear();
            PlaceWindow();
            Shown += async (s, e) => await InitAsync();
        }

        bool Dark { get { return settings.Bool("dark", true); } }

        static bool IsValidProfileId(string id)
        {
            if (string.IsNullOrEmpty(id) || id.Length < 4 || id.Length > 32) return false;
            foreach (char c in id)
                if (!char.IsLetterOrDigit(c) && c != '_' && c != '-') return false;
            return true;
        }

        static uint HashSeed(string seed)
        {
            uint h = 2166136261u;
            if (string.IsNullOrEmpty(seed)) return h;
            foreach (char c in seed)
            {
                h ^= (uint)c;
                h *= 16777619u;
            }
            return h;
        }

        static readonly string[] ChromeMajors = { "124", "125", "126", "127", "128", "129", "130", "131", "132", "133", "134" };

        static string PickUserAgent(string seed)
        {
            uint h = HashSeed(seed);
            string maj = ChromeMajors[h % (uint)ChromeMajors.Length];
            uint patch = 1000u + ((h >> 8) % 6000u);
            uint build = 40u + ((h >> 20) % 180u);
            return "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/" + maj + ".0." + patch + "." + build + " Safari/537.36";
        }

        void CleanOldProfiles(string activeId)
        {
            try
            {
                string profRoot = Path.Combine(App.DataDir, "profiles");
                if (Directory.Exists(profRoot))
                {
                    foreach (string dir in Directory.GetDirectories(profRoot))
                    {
                        string name = Path.GetFileName(dir);
                        if (!string.Equals(name, activeId, StringComparison.OrdinalIgnoreCase))
                            try { Directory.Delete(dir, true); } catch { }
                    }
                }
                if (settings.Bool("cleanLegacyProfile", false))
                {
                    string legacy = Path.Combine(App.DataDir, "WebView2");
                    bool deleted = true;
                    if (Directory.Exists(legacy))
                        try { Directory.Delete(legacy, true); } catch { deleted = false; }
                    if (deleted)
                    {
                        settings.Values["cleanLegacyProfile"] = false;
                        settings.Save();
                    }
                }
            }
            catch { }
        }

        void EnsurePrivacySeed()
        {
            if (string.IsNullOrEmpty(settings.Str("fpSeed", "")))
            {
                settings.Values["fpSeed"] = Guid.NewGuid().ToString("N").Substring(0, 8);
                settings.Save();
            }
        }

        void ApplyPrivacySettings()
        {
            if (core == null) return;
            EnsurePrivacySeed();
            if (settings.Bool("fpSpoof", true))
                core.Settings.UserAgent = PickUserAgent(settings.Str("fpSeed", ""));
        }

        async Task InitAsync()
        {
            string pid = settings.Str("profileId", "");
            CleanOldProfiles(pid);
            EnsurePrivacySeed();
            string userData = IsValidProfileId(pid)
                ? Path.Combine(Path.Combine(App.DataDir, "profiles"), pid)
                : Path.Combine(App.DataDir, "WebView2");
            try
            {
                Directory.CreateDirectory(userData);
                env = await CoreWebView2Environment.CreateAsync(null, userData, null);
                await web.EnsureCoreWebView2Async(env);
            }
            catch (WebView2RuntimeNotFoundException)
            {
                if (MessageBox.Show(this,
                        "MoggTV braucht die \"Microsoft Edge WebView2 Runtime\" (bei Windows 11 normalerweise schon dabei).\n\nDownload-Seite jetzt öffnen?",
                        App.Name, MessageBoxButtons.YesNo, MessageBoxIcon.Information) == DialogResult.Yes)
                    App.OpenExternal("https://developer.microsoft.com/microsoft-edge/webview2/");
                Close();
                return;
            }
            catch (Exception ex) { App.Fail(ex); Close(); return; }

            core = web.CoreWebView2;
            CoreWebView2Settings cs = core.Settings;
            cs.AreDevToolsEnabled = devtools;
            cs.AreBrowserAcceleratorKeysEnabled = devtools;   // App-Gefühl: kein Drucken/Suchen/Browser-Shortcuts
            cs.IsStatusBarEnabled = false;
            cs.IsPasswordAutosaveEnabled = false;
            ApplyPrivacySettings();

            core.PermissionRequested += OnPermissionRequested;
            core.NewWindowRequested += OnNewWindowRequested;
            core.NavigationStarting += OnNavigationStarting;
            core.NavigationCompleted += (s, e) => PersistCookies();
            core.ContentLoading += (s, e) => ResolvePerms(false);   // neue Seite: offene Abfrage der alten Seite verfällt
            core.WebMessageReceived += OnWebMessageReceived;
            core.WebResourceRequested += OnWebResourceRequested;
            core.ContextMenuRequested += OnContextMenuRequested;
            core.ContainsFullScreenElementChanged += (s, e) => SetFullscreen(core.ContainsFullScreenElement);
            core.ProcessFailed += OnProcessFailed;
            ApplyNative();

            cookieTimer.Interval = 60000;
            cookieTimer.Tick += (s, e) => PersistCookies();
            cookieTimer.Start();

            await ClearStoredMediaPermissionsAsync();
            modJs = Encoding.UTF8.GetString(App.Resource("mod.js"));
            await RegisterScriptAsync();
            web.ZoomFactor = Math.Max(0.5, Math.Min(2.0, settings.Num("zoom", 1.0)));
            web.ZoomFactorChanged += OnZoomChanged;
            core.Navigate(App.StartUrl);
            if (settings.Bool("updCheck", true) && !string.IsNullOrEmpty(settings.Str("updRepo", "caedesdev/moggtv-releases").Trim())) ScheduleStartupUpdate();
        }

        // ── Mod-Skript: läuft in jeder ome.tv-Seite, bevor die Seite selbst lädt ──
        async Task RegisterScriptAsync()
        {
            Dictionary<string, object> boot = new Dictionary<string, object>();
            boot["version"] = App.Version;
            boot["settings"] = settings.Values;
            if (scriptId != null) { core.RemoveScriptToExecuteOnDocumentCreated(scriptId); scriptId = null; }
            scriptId = await core.AddScriptToExecuteOnDocumentCreatedAsync("window.__MOGG__=" + Json.Write(boot) + ";\n" + modJs);
        }

        async void RefreshScript()
        {
            scriptDirty = true;
            if (scriptBusy) return;
            scriptBusy = true;
            try
            {
                while (scriptDirty)
                {
                    scriptDirty = false;
                    await RegisterScriptAsync();
                }
            }
            catch { }
            finally { scriptBusy = false; }
        }

        // ── Nachrichten aus der Mod ──
        void OnWebMessageReceived(object sender, CoreWebView2WebMessageReceivedEventArgs e)
        {
            if (!Hosts.IsOme(e.Source)) return;
            string raw;
            try { raw = e.TryGetWebMessageAsString(); } catch { return; }
            if (raw == null) return;
            // Der Partner-Verlauf kann groß werden: Er kommt als eigene Nachricht, nicht als JSON-Objekt.
            if (raw.StartsWith(HistoryPrefix, StringComparison.Ordinal)) { SaveHistory(raw.Substring(HistoryPrefix.Length)); return; }
            Dictionary<string, object> msg;
            try { msg = Json.Parse(raw); } catch { return; }
            if (msg == null) return;
            object cmd;
            msg.TryGetValue("cmd", out cmd);
            switch (cmd as string)
            {
                case "ready":
                    Push(null);
                    PushAccess();
                    AskPage();   // falls die Seite schon vor "ready" gefragt hat
                    break;
                case "perm":
                    AnswerPerm((int)Json.Num(msg, "id", -1), Json.Str(msg, "choice"));
                    break;
                case "access":
                    string mode = Json.Str(msg, "mode");
                    if (mode != null) SetAccess(mode);
                    string session = Json.Str(msg, "session");
                    if (session != null) sessionAccess = session == "allow" || session == "deny" ? session : "";
                    string now = Access();
                    if (now != "ask") ResolvePerms(now == "allow");
                    PushAccess();
                    if (Json.Bool(msg, "reload", false)) core.Reload();
                    break;
                case "privacy":
                    App.OpenPrivacySettings(Json.Str(msg, "page"));
                    break;
                case "settings":
                    object s;
                    msg.TryGetValue("settings", out s);
                    settings.Merge(s as Dictionary<string, object>);
                    settings.Save();
                    ApplyNative();
                    RefreshScript();
                    break;
                case "zoom":
                    double d = Json.Num(msg, "value", 0);
                    double z = d == 0 ? 1.0 : Math.Round(web.ZoomFactor + d, 2);
                    web.ZoomFactor = Math.Max(0.5, Math.Min(2.0, z));
                    break;
                case "zoomSet":
                    web.ZoomFactor = Math.Max(0.5, Math.Min(2.0, Json.Num(msg, "value", 1.0)));
                    break;
                case "fullscreen":
                    SetFullscreen(!fullscreen);
                    break;
                case "exitFullscreen":
                    SetFullscreen(false);
                    break;
                case "reload":
                    core.Reload();
                    break;
                case "click":
                    TrustedClick(Json.Num(msg, "x", -1), Json.Num(msg, "y", -1));
                    break;
                case "flash":
                    if (Form.ActiveForm != this) Native.Flash(Handle);
                    break;
                case "clearData":
                    ClearData();
                    break;
                case "historyLoad":
                    PushHistory();
                    break;
                case "snapshot":
                    TakeSnapshot(Json.Str(msg, "name"));
                    break;
                case "iplookup":
                    DoIpLookup(Json.Str(msg, "ip"), Json.Str(msg, "provider"));
                    break;
                case "tilelookup":
                    DoTileLookup(
                        Json.Str(msg, "key"),
                        Json.Str(msg, "style"),
                        (int)Math.Round(Json.Num(msg, "z", 11)),
                        (int)Math.Round(Json.Num(msg, "x", 0)),
                        (int)Math.Round(Json.Num(msg, "y", 0)));
                    break;
                case "exportConfig":
                    ExportConfigFile(Json.Str(msg, "json"));
                    break;
                case "importConfig":
                    ImportConfigFile();
                    break;
                case "checkUpdate":
                    CheckForUpdateAsync(Json.Bool(msg, "install", false), false);
                    break;
                case "installUpdate":
                    CheckForUpdateAsync(true, false);
                    break;
                case "newSession":
                    ResetBrowserSession(Json.Bool(msg, "reloadOnly", false));
                    break;
            }
        }

        void ExportConfigFile(string json)
        {
            if (core == null || string.IsNullOrEmpty(json)) return;
            try
            {
                using (SaveFileDialog dlg = new SaveFileDialog())
                {
                    dlg.Title = "MoggTV Config exportieren";
                    dlg.Filter = "MoggTV Config (*.json)|*.json|Alle Dateien (*.*)|*.*";
                    dlg.DefaultExt = "json";
                    dlg.AddExtension = true;
                    dlg.FileName = "moggtv-config-" + DateTime.Now.ToString("yyyyMMdd-HHmm", CultureInfo.InvariantCulture) + ".json";
                    if (dlg.ShowDialog(this) != DialogResult.OK) return;
                    File.WriteAllText(dlg.FileName, json, new UTF8Encoding(false));
                    try { core.PostWebMessageAsJson("{\"type\":\"exportConfig\",\"ok\":true}"); } catch { }
                }
            }
            catch (Exception ex) { App.Fail(ex); }
        }

        void ImportConfigFile()
        {
            if (core == null) return;
            try
            {
                using (OpenFileDialog dlg = new OpenFileDialog())
                {
                    dlg.Title = "MoggTV Config importieren";
                    dlg.Filter = "MoggTV Config (*.json)|*.json|Alle Dateien (*.*)|*.*";
                    dlg.CheckFileExists = true;
                    if (dlg.ShowDialog(this) != DialogResult.OK) return;
                    FileInfo fi = new FileInfo(dlg.FileName);
                    if (fi.Length > 1024 * 1024)
                    {
                        try { core.PostWebMessageAsJson("{\"type\":\"importConfig\",\"error\":\"file too large\"}"); } catch { }
                        return;
                    }
                    string text = File.ReadAllText(dlg.FileName, Encoding.UTF8);
                    try { core.PostWebMessageAsJson("{\"type\":\"importConfig\",\"json\":" + Json.Write(text) + "}"); } catch { }
                }
            }
            catch (Exception ex) { App.Fail(ex); }
        }

        // IP-Geo-Abfrage über den Hostprozess: umgeht die CSP von ome.tv und klappt auch für IPv6.
        static bool tlsSet;
        static void EnsureTls()
        {
            if (tlsSet) return;
            System.Net.ServicePointManager.SecurityProtocol = System.Net.SecurityProtocolType.Tls12 | System.Net.SecurityProtocolType.Tls11 | System.Net.SecurityProtocolType.Tls;
            tlsSet = true;
        }

        static string HttpGetText(string url, int timeoutMs)
        {
            try
            {
                EnsureTls();
                System.Net.HttpWebRequest req = (System.Net.HttpWebRequest)System.Net.WebRequest.Create(url);
                req.UserAgent = "MoggTV/1.0";
                req.Timeout = timeoutMs;
                req.ReadWriteTimeout = timeoutMs;
                using (System.Net.WebResponse resp = req.GetResponse())
                using (Stream s = resp.GetResponseStream())
                using (StreamReader sr = new StreamReader(s, Encoding.UTF8))
                    return sr.ReadToEnd();
            }
            catch { return null; }
        }

        bool updateBusy;

        async void ScheduleStartupUpdate()
        {
            await Task.Delay(2500);
            if (!IsDisposed) CheckForUpdateAsync(settings.Bool("updAuto", true), true);
        }

        void PostUpdate(string state, string latest, string err, string note)
        {
            if (core == null || IsDisposed) return;
            Action sendMsg = () =>
            {
                if (core == null || IsDisposed) return;
                Dictionary<string, object> p = new Dictionary<string, object>();
                p["type"] = "update";
                p["state"] = state;
                if (!string.IsNullOrEmpty(latest)) p["latest"] = latest;
                if (!string.IsNullOrEmpty(err)) p["error"] = err;
                if (!string.IsNullOrEmpty(note)) p["note"] = note;
                try { core.PostWebMessageAsJson(Json.Write(p)); } catch { }
            };
            if (InvokeRequired) { try { BeginInvoke(sendMsg); } catch { } }
            else sendMsg();
        }

        static bool IsValidRepo(string repo)
        {
            if (string.IsNullOrEmpty(repo)) return false;
            string[] parts = repo.Split('/');
            if (parts.Length != 2) return false;
            foreach (string part in parts)
            {
                if (part.Length == 0 || part.Length > 100) return false;
                foreach (char c in part)
                    if (!char.IsLetterOrDigit(c) && c != '_' && c != '.' && c != '-') return false;
            }
            return true;
        }

        static Version ParseTagVersion(string tag)
        {
            if (string.IsNullOrEmpty(tag)) return null;
            string s = tag.Trim();
            if (s.StartsWith("v", StringComparison.OrdinalIgnoreCase)) s = s.Substring(1);
            int dash = s.IndexOf('-');
            if (dash > 0) s = s.Substring(0, dash);
            Version v;
            return Version.TryParse(s, out v) ? v : null;
        }

        static string GithubGetText(string url, string token, out int statusCode)
        {
            statusCode = 0;
            try
            {
                EnsureTls();
                System.Net.HttpWebRequest req = (System.Net.HttpWebRequest)System.Net.WebRequest.Create(url);
                req.UserAgent = "MoggTV/" + App.Version;
                req.Accept = "application/vnd.github+json";
                if (!string.IsNullOrEmpty(token)) req.Headers["Authorization"] = "Bearer " + token;
                req.Timeout = 10000;
                req.ReadWriteTimeout = 10000;
                using (System.Net.HttpWebResponse resp = (System.Net.HttpWebResponse)req.GetResponse())
                {
                    statusCode = (int)resp.StatusCode;
                    using (Stream s = resp.GetResponseStream())
                    using (StreamReader sr = new StreamReader(s, Encoding.UTF8))
                        return sr.ReadToEnd();
                }
            }
            catch (System.Net.WebException ex)
            {
                System.Net.HttpWebResponse r = ex.Response as System.Net.HttpWebResponse;
                if (r != null) statusCode = (int)r.StatusCode;
                return null;
            }
            catch { return null; }
        }

        static byte[] GithubGetAsset(string url, string token, bool octet)
        {
            try
            {
                EnsureTls();
                System.Net.HttpWebRequest req = (System.Net.HttpWebRequest)System.Net.WebRequest.Create(url);
                req.UserAgent = "MoggTV/" + App.Version;
                if (octet) req.Accept = "application/octet-stream";
                if (!string.IsNullOrEmpty(token)) req.Headers["Authorization"] = "Bearer " + token;
                req.AllowAutoRedirect = true;
                req.Timeout = 60000;
                req.ReadWriteTimeout = 60000;
                using (System.Net.WebResponse resp = req.GetResponse())
                using (Stream s = resp.GetResponseStream())
                using (MemoryStream ms = new MemoryStream())
                {
                    s.CopyTo(ms);
                    return ms.ToArray();
                }
            }
            catch { return null; }
        }

        async void CheckForUpdateAsync(bool autoInstall, bool quiet)
        {
            if (updateBusy) return;
            updateBusy = true;
            string repo = settings.Str("updRepo", "caedesdev/moggtv-releases").Trim();
            string token = settings.Str("updToken", "").Trim();
            if (!IsValidRepo(repo))
            {
                updateBusy = false;
                PostUpdate("error", "", "invalid repo (use owner/name)", quiet ? "quiet" : "");
                return;
            }
            PostUpdate("checking", "", "", quiet ? "quiet" : "");
            await Task.Run(() =>
            {
                try
                {
                    int code;
                    string raw = GithubGetText("https://api.github.com/repos/" + repo + "/releases/latest", token, out code);
                    if (string.IsNullOrEmpty(raw))
                    {
                        string msg = code == 404 && string.IsNullOrEmpty(token)
                            ? "private repo or no release (token needed?)"
                            : (code > 0 ? "github http " + code : "network error");
                        PostUpdate("error", "", msg, quiet ? "quiet" : "");
                        return;
                    }
                    Dictionary<string, object> rel = Json.Parse(raw);
                    string tag = Json.Str(rel, "tag_name") ?? "";
                    Version remoteVer = ParseTagVersion(tag);
                    Version localVer = ParseTagVersion(App.Version);
                    if (remoteVer == null || localVer == null)
                    {
                        PostUpdate("error", tag, "invalid release version", quiet ? "quiet" : "");
                        return;
                    }
                    if (remoteVer <= localVer)
                    {
                        PostUpdate("up_to_date", tag, "", quiet ? "quiet" : "");
                        return;
                    }
                    string apiAsset = null;
                    string dlAsset = null;
                    object ao;
                    IList assets = rel != null && rel.TryGetValue("assets", out ao) ? ao as IList : null;
                    if (assets != null)
                    {
                        foreach (object item in assets)
                        {
                            Dictionary<string, object> a = item as Dictionary<string, object>;
                            if (a == null) continue;
                            string name = Json.Str(a, "name") ?? "";
                            if (!name.EndsWith(".exe", StringComparison.OrdinalIgnoreCase)) continue;
                            if (string.IsNullOrEmpty(apiAsset) || string.Equals(name, "MoggTV.exe", StringComparison.OrdinalIgnoreCase))
                            {
                                apiAsset = Json.Str(a, "url");
                                dlAsset = Json.Str(a, "browser_download_url");
                                if (string.Equals(name, "MoggTV.exe", StringComparison.OrdinalIgnoreCase)) break;
                            }
                        }
                    }
                    if (string.IsNullOrEmpty(apiAsset) && string.IsNullOrEmpty(dlAsset))
                    {
                        PostUpdate("error", tag, "no .exe asset in release", quiet ? "quiet" : "");
                        return;
                    }
                    if (!autoInstall)
                    {
                        PostUpdate("available", tag, "", quiet ? "quiet" : "");
                        return;
                    }
                    PostUpdate("downloading", tag, "", "");
                    byte[] bytes = !string.IsNullOrEmpty(apiAsset) ? GithubGetAsset(apiAsset, token, true) : null;
                    if ((bytes == null || bytes.Length < 100000) && !string.IsNullOrEmpty(dlAsset) && string.IsNullOrEmpty(token))
                        bytes = GithubGetAsset(dlAsset, "", false);
                    if (bytes == null || bytes.Length < 100000 || bytes[0] != 0x4D || bytes[1] != 0x5A)
                    {
                        PostUpdate("error", tag, "download failed or blocked", quiet ? "quiet" : "");
                        return;
                    }
                    PostUpdate("installing", tag, "", "");
                    string exe = Application.ExecutablePath;
                    string old = exe + ".old";
                    string tmp = exe + ".new";
                    File.WriteAllBytes(tmp, bytes);
                    if (File.Exists(old)) try { File.Delete(old); } catch { }
                    File.Move(exe, old);
                    File.Move(tmp, exe);
                    Process.Start(new ProcessStartInfo(exe) { WorkingDirectory = Path.GetDirectoryName(exe) ?? "" });
                    BeginInvoke((Action)(() => Application.Exit()));
                }
                catch (Exception ex)
                {
                    PostUpdate("error", "", ex.Message, quiet ? "quiet" : "");
                }
                finally { updateBusy = false; }
            });
        }

        static byte[] HttpGetBytes(string url, int timeoutMs)
        {
            try
            {
                EnsureTls();
                System.Net.HttpWebRequest req = (System.Net.HttpWebRequest)System.Net.WebRequest.Create(url);
                req.UserAgent = "MoggTV/1.0";
                req.Timeout = timeoutMs;
                req.ReadWriteTimeout = timeoutMs;
                using (System.Net.WebResponse resp = req.GetResponse())
                using (Stream s = resp.GetResponseStream())
                using (MemoryStream ms = new MemoryStream())
                {
                    s.CopyTo(ms);
                    return ms.ToArray();
                }
            }
            catch { return null; }
        }

        static string LookupIpWho(string ip)
        {
            string raw = HttpGetText("https://ipwho.is/" + Uri.EscapeDataString(ip), 7000);
            Dictionary<string, object> p = null;
            try { if (!string.IsNullOrEmpty(raw)) p = Json.Parse(raw); } catch { }
            if (p != null && Json.Bool(p, "success", false))
            {
                p["provider"] = "ipwho";
                return Json.Write(p);
            }
            return null;
        }

        static string LookupIpApi(string ip)
        {
            string raw = HttpGetText("http://ip-api.com/json/" + Uri.EscapeDataString(ip) + "?fields=status,country,countryCode,regionName,city,lat,lon,isp,org,as,timezone,proxy,hosting,mobile,query", 7000);
            Dictionary<string, object> alt = null;
            try { if (!string.IsNullOrEmpty(raw)) alt = Json.Parse(raw); } catch { }
            if (alt != null && Json.Str(alt, "status") == "success")
            {
                Dictionary<string, object> norm = new Dictionary<string, object>();
                norm["ip"] = Json.Str(alt, "query") ?? ip;
                norm["success"] = true;
                norm["provider"] = "ipapi";
                norm["city"] = Json.Str(alt, "city") ?? "";
                norm["region"] = Json.Str(alt, "regionName") ?? "";
                norm["country"] = Json.Str(alt, "country") ?? "";
                norm["country_code"] = Json.Str(alt, "countryCode") ?? "";
                norm["proxy"] = Json.Bool(alt, "proxy", false);
                norm["hosting"] = Json.Bool(alt, "hosting", false);
                norm["mobile"] = Json.Bool(alt, "mobile", false);
                double latVal = Json.Num(alt, "lat", double.NaN);
                double lonVal = Json.Num(alt, "lon", double.NaN);
                if (!double.IsNaN(latVal) && !double.IsNaN(lonVal))
                {
                    norm["latitude"] = latVal;
                    norm["longitude"] = lonVal;
                }
                Dictionary<string, object> conn = new Dictionary<string, object>();
                conn["isp"] = Json.Str(alt, "isp") ?? "";
                conn["org"] = Json.Str(alt, "org") ?? "";
                conn["domain"] = Json.Str(alt, "as") ?? "";
                norm["connection"] = conn;
                Dictionary<string, object> tz = new Dictionary<string, object>();
                tz["id"] = Json.Str(alt, "timezone") ?? "";
                norm["timezone"] = tz;
                return Json.Write(norm);
            }
            return null;
        }

        static string LookupIpInfo(string ip)
        {
            string raw = HttpGetText("https://ipinfo.io/" + Uri.EscapeDataString(ip) + "/json", 7000);
            Dictionary<string, object> p = null;
            try { if (!string.IsNullOrEmpty(raw)) p = Json.Parse(raw); } catch { }
            if (p == null || Json.Bool(p, "bogon", false)) return null;
            string loc = Json.Str(p, "loc");
            string country = Json.Str(p, "country");
            if (string.IsNullOrEmpty(loc) && string.IsNullOrEmpty(country)) return null;
            Dictionary<string, object> norm = new Dictionary<string, object>();
            norm["ip"] = Json.Str(p, "ip") ?? ip;
            norm["success"] = true;
            norm["provider"] = "ipinfo";
            norm["city"] = Json.Str(p, "city") ?? "";
            norm["region"] = Json.Str(p, "region") ?? "";
            norm["country"] = country ?? "";
            norm["country_code"] = country ?? "";
            if (!string.IsNullOrEmpty(loc))
            {
                string[] parts = loc.Split(',');
                double la, lo;
                if (parts.Length == 2
                    && double.TryParse(parts[0], NumberStyles.Float, CultureInfo.InvariantCulture, out la)
                    && double.TryParse(parts[1], NumberStyles.Float, CultureInfo.InvariantCulture, out lo))
                {
                    norm["latitude"] = la;
                    norm["longitude"] = lo;
                }
            }
            Dictionary<string, object> conn = new Dictionary<string, object>();
            conn["isp"] = Json.Str(p, "org") ?? "";
            conn["domain"] = Json.Str(p, "hostname") ?? "";
            norm["connection"] = conn;
            Dictionary<string, object> tz = new Dictionary<string, object>();
            tz["id"] = Json.Str(p, "timezone") ?? "";
            norm["timezone"] = tz;
            return Json.Write(norm);
        }

        double selfLat = double.NaN, selfLon = double.NaN;
        bool selfGeoDone;

        async void DoIpLookup(string ip, string providerRaw)
        {
            if (core == null || string.IsNullOrEmpty(ip)) return;
            string prov = providerRaw == "ipwho" || providerRaw == "ipapi" || providerRaw == "ipinfo" ? providerRaw : "auto";
            string dataJson = await Task.Run<string>(() =>
            {
                if (!selfGeoDone)
                {
                    selfGeoDone = true;
                    try
                    {
                        string sRaw = HttpGetText("http://ip-api.com/json/?fields=status,lat,lon", 4000);
                        Dictionary<string, object> sj = !string.IsNullOrEmpty(sRaw) ? Json.Parse(sRaw) : null;
                        if (sj != null && Json.Str(sj, "status") == "success")
                        {
                            selfLat = Json.Num(sj, "lat", double.NaN);
                            selfLon = Json.Num(sj, "lon", double.NaN);
                        }
                        if (double.IsNaN(selfLat) || double.IsNaN(selfLon))
                        {
                            string wRaw = HttpGetText("https://ipwho.is/", 4000);
                            Dictionary<string, object> wj = !string.IsNullOrEmpty(wRaw) ? Json.Parse(wRaw) : null;
                            if (wj != null && Json.Bool(wj, "success", false))
                            {
                                selfLat = Json.Num(wj, "latitude", double.NaN);
                                selfLon = Json.Num(wj, "longitude", double.NaN);
                            }
                        }
                    }
                    catch { }
                }
                if (prov == "ipwho") return LookupIpWho(ip) ?? LookupIpApi(ip);
                if (prov == "ipapi") return LookupIpApi(ip) ?? LookupIpWho(ip);
                if (prov == "ipinfo") return LookupIpInfo(ip) ?? LookupIpApi(ip);
                return LookupIpApi(ip) ?? LookupIpWho(ip) ?? LookupIpInfo(ip);
            });
            string selfPart = (!double.IsNaN(selfLat) && !double.IsNaN(selfLon))
                ? ",\"selfLat\":" + selfLat.ToString(CultureInfo.InvariantCulture) + ",\"selfLon\":" + selfLon.ToString(CultureInfo.InvariantCulture)
                : "";
            string payload = "{\"type\":\"iplookup\",\"ip\":" + Json.Write(ip) + ",\"provider\":" + Json.Write(prov) + selfPart + ",\"data\":" + (string.IsNullOrEmpty(dataJson) ? "null" : dataJson) + "}";
            try { core.PostWebMessageAsJson(payload); } catch { }
        }

        // Einzelne 256x256-Kacheln für flüssiges 60fps-Canvas-Rendering laden & cachen.
        static readonly Dictionary<string, byte[]> tileCache = new Dictionary<string, byte[]>();
        static readonly Queue<string> tileOrder = new Queue<string>();

        static byte[] FetchTileUrl(string cacheKey, string[] urls)
        {
            lock (tileCache)
            {
                byte[] cached;
                if (tileCache.TryGetValue(cacheKey, out cached)) return cached;
            }
            byte[] data = null;
            for (int i = 0; i < urls.Length; i++)
            {
                data = HttpGetBytes(urls[i], 6000);
                if (data != null && data.Length > 100) break;
                data = null;
            }
            if (data != null)
            {
                lock (tileCache)
                {
                    if (!tileCache.ContainsKey(cacheKey))
                    {
                        if (tileOrder.Count >= 512) tileCache.Remove(tileOrder.Dequeue());
                        tileCache[cacheKey] = data;
                        tileOrder.Enqueue(cacheKey);
                    }
                }
            }
            return data;
        }

        static byte[] FetchBaseTile(string style, int z, int x, int y)
        {
            string zyx = z.ToString(CultureInfo.InvariantCulture) + "/" + y.ToString(CultureInfo.InvariantCulture) + "/" + x.ToString(CultureInfo.InvariantCulture);
            string zxy = z.ToString(CultureInfo.InvariantCulture) + "/" + x.ToString(CultureInfo.InvariantCulture) + "/" + y.ToString(CultureInfo.InvariantCulture);
            string[] urls;
            if (style == "osm")
            {
                urls = new[]
                {
                    "https://tile.openstreetmap.org/" + zxy + ".png",
                    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/" + zyx
                };
            }
            else if (style == "opentopo")
            {
                urls = new[]
                {
                    "https://a.tile.opentopomap.org/" + zxy + ".png",
                    "https://b.tile.opentopomap.org/" + zxy + ".png",
                    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/" + zyx
                };
            }
            else if (style == "street")
            {
                urls = new[]
                {
                    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/" + zyx,
                    "https://tile.openstreetmap.org/" + zxy + ".png"
                };
            }
            else if (style == "hybrid")
            {
                urls = new[]
                {
                    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/" + zyx,
                    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/" + zyx
                };
            }
            else if (style == "voyager")
            {
                urls = new[]
                {
                    "https://a.basemaps.cartocdn.com/rastertiles/voyager/" + zxy + ".png",
                    "https://b.basemaps.cartocdn.com/rastertiles/voyager/" + zxy + ".png",
                    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/" + zyx
                };
            }
            else if (style == "dark")
            {
                urls = new[]
                {
                    "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/" + zyx,
                    "https://a.basemaps.cartocdn.com/dark_all/" + zxy + ".png"
                };
            }
            else
            {
                // Standard ("topo"): Esri World Topo – grüne Wälder/Parks, Relief, saubere Straßen wie Google Maps
                urls = new[]
                {
                    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/" + zyx,
                    "https://tile.openstreetmap.org/" + zxy + ".png"
                };
            }
            return FetchTileUrl("base:" + style + ":" + zxy, urls);
        }

        static byte[] FetchOverlayTile(string style, int z, int x, int y)
        {
            string zyx = z.ToString(CultureInfo.InvariantCulture) + "/" + y.ToString(CultureInfo.InvariantCulture) + "/" + x.ToString(CultureInfo.InvariantCulture);
            if (style == "hybrid")
                return FetchTileUrl("ov:hybrid:" + zyx, new[] { "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/" + zyx });
            if (style == "dark")
                return FetchTileUrl("ov:dark:" + zyx, new[] { "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/" + zyx });
            return null;
        }

        async void DoTileLookup(string key, string styleRaw, int zoom, int tx, int ty)
        {
            if (core == null || string.IsNullOrEmpty(key)) return;
            int z = Math.Max(0, Math.Min(17, zoom));
            int n = 1 << z;
            if (ty < 0 || ty >= n) return;
            int x = ((tx % n) + n) % n;
            string style = styleRaw == "osm" || styleRaw == "opentopo" || styleRaw == "street" || styleRaw == "hybrid" || styleRaw == "dark" || styleRaw == "voyager" ? styleRaw : "topo";
            string dataUri = await Task.Run<string>(() =>
            {
                try
                {
                    byte[] baseBytes = FetchBaseTile(style, z, x, ty);
                    if (baseBytes == null) return null;
                    byte[] outBytes = baseBytes;
                    if (style == "hybrid" || style == "dark")
                    {
                        byte[] ovBytes = FetchOverlayTile(style, z, x, ty);
                        if (ovBytes != null)
                        {
                            string compKey = "comp:" + style + ":" + z.ToString(CultureInfo.InvariantCulture) + "/" + x.ToString(CultureInfo.InvariantCulture) + "/" + ty.ToString(CultureInfo.InvariantCulture);
                            lock (tileCache)
                            {
                                byte[] cached;
                                if (tileCache.TryGetValue(compKey, out cached)) outBytes = cached;
                            }
                            if (outBytes == baseBytes)
                            {
                                try
                                {
                                    using (MemoryStream msB = new MemoryStream(baseBytes))
                                    using (MemoryStream msO = new MemoryStream(ovBytes))
                                    using (Image imgB = Image.FromStream(msB))
                                    using (Image imgO = Image.FromStream(msO))
                                    using (Bitmap bmp = new Bitmap(256, 256, PixelFormat.Format32bppArgb))
                                    using (Graphics g = Graphics.FromImage(bmp))
                                    using (MemoryStream msOut = new MemoryStream())
                                    {
                                        g.DrawImage(imgB, 0, 0, 256, 256);
                                        g.DrawImage(imgO, 0, 0, 256, 256);
                                        bmp.Save(msOut, ImageFormat.Png);
                                        outBytes = msOut.ToArray();
                                        lock (tileCache)
                                        {
                                            if (!tileCache.ContainsKey(compKey))
                                            {
                                                if (tileOrder.Count >= 512) tileCache.Remove(tileOrder.Dequeue());
                                                tileCache[compKey] = outBytes;
                                                tileOrder.Enqueue(compKey);
                                            }
                                        }
                                    }
                                }
                                catch { }
                            }
                        }
                    }
                    bool isJpeg = outBytes.Length > 2 && outBytes[0] == 0xFF && outBytes[1] == 0xD8;
                    return (isJpeg ? "data:image/jpeg;base64," : "data:image/png;base64,") + Convert.ToBase64String(outBytes);
                }
                catch { return null; }
            });
            string payload = "{\"type\":\"tilelookup\",\"key\":" + Json.Write(key) + ",\"dataUri\":" + (string.IsNullOrEmpty(dataUri) ? "null" : Json.Write(dataUri)) + "}";
            try { core.PostWebMessageAsJson(payload); } catch { }
        }

        // Bild der aktuellen Webansicht als PNG in <Datenordner>\partners ablegen.
        async void TakeSnapshot(string name)
        {
            if (core == null) return;
            try
            {
                string dir = Path.Combine(App.DataDir, "partners");
                Directory.CreateDirectory(dir);
                string safe = string.IsNullOrEmpty(name) ? DateTime.Now.ToString("yyyyMMdd_HHmmss", CultureInfo.InvariantCulture) : name;
                foreach (char ch in Path.GetInvalidFileNameChars()) safe = safe.Replace(ch, '_');
                if (safe.Length > 80) safe = safe.Substring(0, 80);
                string path = Path.Combine(dir, safe + ".png");
                using (FileStream fs = new FileStream(path, FileMode.Create, FileAccess.Write))
                    await core.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png, fs);
            }
            catch { }
        }

        // F1–F24 ohne Zusatztasten an die Mod melden. Nichts wird geschluckt: Die Mod filtert doppelte Meldungen.
        void ForwardKey(Keys key, Keys mods, bool repeat)
        {
            if (core == null || mods != Keys.None || key < Keys.F1 || key > Keys.F24) return;
            string code = "F" + ((int)key - (int)Keys.F1 + 1).ToString(CultureInfo.InvariantCulture);
            try { core.PostWebMessageAsJson("{\"type\":\"key\",\"code\":\"" + code + "\",\"repeat\":" + (repeat ? "true" : "false") + "}"); }
            catch { }
        }

        // Hat die Webansicht keinen Fokus (z. B. direkt nach dem Login-Fenster), landen Tasten hier.
        protected override bool ProcessCmdKey(ref Message msg, Keys keyData)
        {
            const int WM_KEYDOWN = 0x100, WM_SYSKEYDOWN = 0x104;
            if ((msg.Msg == WM_KEYDOWN || msg.Msg == WM_SYSKEYDOWN) && !web.ContainsFocus)
                ForwardKey(keyData & Keys.KeyCode, keyData & Keys.Modifiers, (msg.LParam.ToInt64() & 0x40000000L) != 0);
            return base.ProcessCmdKey(ref msg, keyData);
        }

        // Login-Fenster zu: Cookies sichern und Tastatur zurück auf die Seite.
        void AfterPopup()
        {
            PersistCookies();
            if (IsDisposed || core == null) return;
            try { web.Focus(); } catch { }
        }

        // Zustand an die Mod schicken (Zoom, Vollbild) – optional mit kurzer Einblendung.
        void Push(string toast)
        {
            if (core == null) return;
            Dictionary<string, object> d = new Dictionary<string, object>();
            d["type"] = "state";
            d["zoom"] = Math.Round(web.ZoomFactor, 2);
            d["fullscreen"] = fullscreen;
            if (toast != null) d["toast"] = toast;
            try { core.PostWebMessageAsJson(Json.Write(d)); } catch { }
        }

        void OnZoomChanged(object sender, EventArgs e)
        {
            settings.Values["zoom"] = Math.Round(web.ZoomFactor, 2);
            settings.Save();
            Push("zoom " + Math.Round(web.ZoomFactor * 100).ToString(CultureInfo.InvariantCulture) + " %");
        }

        // Echter Mausklick (z. B. "Nächster Partner" per Hotkey) – die Seite sieht ihn wie einen normalen Klick.
        async void TrustedClick(double x, double y)
        {
            if (core == null || x < 0 || y < 0) return;
            string pos = "\"x\":" + x.ToString("0.##", CultureInfo.InvariantCulture) + ",\"y\":" + y.ToString("0.##", CultureInfo.InvariantCulture);
            try
            {
                await core.CallDevToolsProtocolMethodAsync("Input.dispatchMouseEvent", "{\"type\":\"mouseMoved\"," + pos + ",\"button\":\"none\",\"buttons\":0}");
                await core.CallDevToolsProtocolMethodAsync("Input.dispatchMouseEvent", "{\"type\":\"mousePressed\"," + pos + ",\"button\":\"left\",\"buttons\":1,\"clickCount\":1}");
                await core.CallDevToolsProtocolMethodAsync("Input.dispatchMouseEvent", "{\"type\":\"mouseReleased\"," + pos + ",\"button\":\"left\",\"buttons\":0,\"clickCount\":1}");
            }
            catch { }
        }

        // "Abmelden & Daten löschen": Login, Cookies, Cache – die MoggTV-Einstellungen bleiben.
        async void ClearData()
        {
            try
            {
                await core.Profile.ClearBrowsingDataAsync();
                core.Reload();
            }
            catch (Exception ex) { App.Fail(ex); }
        }

        async void ResetBrowserSession(bool reloadOnly)
        {
            try
            {
                string newSeed = Guid.NewGuid().ToString("N").Substring(0, 8);
                settings.Values["fpSeed"] = newSeed;
                if (reloadOnly)
                {
                    settings.Save();
                    ApplyPrivacySettings();
                    if (core != null)
                    {
                        await core.Profile.ClearBrowsingDataAsync();
                        await RegisterScriptAsync();
                        core.Reload();
                    }
                    return;
                }
                string newProfile = Guid.NewGuid().ToString("N").Substring(0, 8);
                settings.Values["profileId"] = newProfile;
                settings.Values["cleanLegacyProfile"] = true;
                settings.Save();

                string exe = Application.ExecutablePath;
                List<string> args = new List<string>();
                if (devtools) args.Add("--devtools");
                if (!string.IsNullOrEmpty(App.CustomDataArg)) args.Add("\"--data=" + App.CustomDataArg + "\"");
                args.Add("--wait-pid=" + Process.GetCurrentProcess().Id);
                Process.Start(new ProcessStartInfo(exe, string.Join(" ", args.ToArray()))
                {
                    WorkingDirectory = Path.GetDirectoryName(exe) ?? ""
                });
                Application.Exit();
            }
            catch (Exception ex) { App.Fail(ex); }
        }

        // ── Eingeloggt bleiben: Sitzungs-Cookies von ome.tv dauerhaft machen ──
        public async void PersistCookies()
        {
            if (core == null || !settings.Bool("stayLoggedIn", true)) return;
            try
            {
                CoreWebView2CookieManager cm = core.CookieManager;
                foreach (string site in CookieSites)
                {
                    List<CoreWebView2Cookie> cookies = await cm.GetCookiesAsync(site);
                    foreach (CoreWebView2Cookie c in cookies)
                    {
                        if (!c.IsSession) continue;
                        c.Expires = DateTime.Now.AddDays(30);
                        cm.AddOrUpdateCookie(c);
                    }
                }
            }
            catch { }
        }

        // ── Tracker blockieren (optional) ──
        void ApplyTrackerBlock(bool on)
        {
            if (core == null || on == trackersBlocked) return;
            trackersBlocked = on;
            foreach (string f in TrackerFilters)
            {
                if (on) core.AddWebResourceRequestedFilter(f, CoreWebView2WebResourceContext.All);
                else core.RemoveWebResourceRequestedFilter(f, CoreWebView2WebResourceContext.All);
            }
        }

        void OnWebResourceRequested(object sender, CoreWebView2WebResourceRequestedEventArgs e)
        {
            if (trackersBlocked) e.Response = env.CreateWebResourceResponse(null, 204, "No Content", "");
        }

        // ── Kamera & Mikro: Erst fragen (pinke Abfrage in der Seite), Antwort merkt sich MoggTV selbst. ──
        // Standort/Benachrichtigungen gibt es nie, andere Seiten bekommen Kamera und Mikro nie.
        sealed class PendingPerm
        {
            public CoreWebView2PermissionRequestedEventArgs Args;
            public CoreWebView2Deferral Deferral;
            public bool Camera;
        }

        void OnPermissionRequested(object sender, CoreWebView2PermissionRequestedEventArgs e)
        {
            CoreWebView2PermissionKind k = e.PermissionKind;
            if (k != CoreWebView2PermissionKind.Camera && k != CoreWebView2PermissionKind.Microphone)
            {
                if (k == CoreWebView2PermissionKind.Geolocation || k == CoreWebView2PermissionKind.Notifications)
                    e.State = CoreWebView2PermissionState.Deny;
                return;
            }
            try { e.SavesInProfile = false; } catch { }   // nichts im Browser-Profil ablegen → jede Anfrage landet hier
            if (!Hosts.IsOme(e.Uri)) { e.State = CoreWebView2PermissionState.Deny; return; }
            string access = Access();
            if (access != "ask")
            {
                e.State = access == "allow" ? CoreWebView2PermissionState.Allow : CoreWebView2PermissionState.Deny;
                return;
            }
            PendingPerm p = new PendingPerm();
            p.Args = e;
            p.Deferral = e.GetDeferral();
            p.Camera = k == CoreWebView2PermissionKind.Camera;
            bool first = pendingPerms.Count == 0;
            if (first) permId++;
            pendingPerms.Add(p);
            AskPage();
            if (first && Form.ActiveForm != this) Native.Flash(Handle);
        }

        // Gespeicherte Wahl ("immer erlauben"/"immer blockieren") vor der Antwort dieser Sitzung.
        string Access()
        {
            string a = settings.Str("mediaAccess", "ask");
            if (a == "allow" || a == "deny") return a;
            return sessionAccess == "allow" || sessionAccess == "deny" ? sessionAccess : "ask";
        }

        void AskPage()
        {
            if (core == null || pendingPerms.Count == 0) return;
            bool cam = false, mic = false;
            foreach (PendingPerm p in pendingPerms) { if (p.Camera) cam = true; else mic = true; }
            Dictionary<string, object> d = new Dictionary<string, object>();
            d["type"] = "perm";
            d["id"] = permId;
            d["camera"] = cam;
            d["microphone"] = mic;
            try { core.PostWebMessageAsJson(Json.Write(d)); } catch { }
        }

        // Antwort aus der Abfrage: "always" | "once" | "deny"
        void AnswerPerm(int id, string choice)
        {
            if (id != permId || pendingPerms.Count == 0) return;
            bool allow = choice == "always" || choice == "once";
            if (choice == "always") SetAccess("allow");
            sessionAccess = allow ? "allow" : "deny";
            ResolvePerms(allow);
            PushAccess();
        }

        void ResolvePerms(bool allow)
        {
            if (pendingPerms.Count == 0) return;
            List<PendingPerm> list = new List<PendingPerm>(pendingPerms);
            pendingPerms.Clear();
            foreach (PendingPerm p in list)
            {
                try { p.Args.State = allow ? CoreWebView2PermissionState.Allow : CoreWebView2PermissionState.Deny; } catch { }
                try { p.Deferral.Complete(); } catch { }   // Anfrage einer schon verlassenen Seite
            }
        }

        void SetAccess(string mode)
        {
            if (mode != "ask" && mode != "allow" && mode != "deny") return;
            if (settings.Str("mediaAccess", "ask") == mode) return;
            settings.Values["mediaAccess"] = mode;
            settings.Save();
            RefreshScript();
        }

        void PushAccess()
        {
            if (core == null) return;
            Dictionary<string, object> d = new Dictionary<string, object>();
            d["type"] = "access";
            d["mode"] = settings.Str("mediaAccess", "ask");
            d["session"] = sessionAccess;
            d["asking"] = pendingPerms.Count > 0;
            try { core.PostWebMessageAsJson(Json.Write(d)); } catch { }
        }

        // ── Partner-Verlauf (Datenordner\history.json, ohne Bilder) ──
        // Liegt neben settings.json, damit "Abmelden und Seitendaten löschen" ihn nicht mitlöscht.
        const string HistoryPrefix = "mogg-history:";
        static string HistoryFile { get { return Path.Combine(App.DataDir, "history.json"); } }

        void PushHistory()
        {
            if (core == null) return;
            string data = null;
            try { if (File.Exists(HistoryFile)) data = File.ReadAllText(HistoryFile, Encoding.UTF8).Trim(); } catch { }
            if (string.IsNullOrEmpty(data) || data[0] != '[') data = "[]";
            try { core.PostWebMessageAsJson("{\"type\":\"history\",\"list\":" + data + "}"); }
            catch
            {
                // Kaputte Datei nicht überschreiben lassen: zur Seite legen, leer weitermachen.
                try { File.Copy(HistoryFile, HistoryFile + ".kaputt", true); } catch { }
                try { core.PostWebMessageAsJson("{\"type\":\"history\",\"list\":[]}"); } catch { }
            }
        }

        static void SaveHistory(string data)
        {
            if (data == null || data.Length > 48 * 1024 * 1024) return;
            data = data.Trim();
            if (data.Length < 2 || data[0] != '[' || data[data.Length - 1] != ']') return;
            string tmp = HistoryFile + ".tmp";
            try
            {
                File.WriteAllText(tmp, data, new UTF8Encoding(false));
                if (File.Exists(HistoryFile)) File.Replace(tmp, HistoryFile, null);
                else File.Move(tmp, HistoryFile);
            }
            catch
            {
                try { File.Copy(tmp, HistoryFile, true); File.Delete(tmp); } catch { }
            }
        }

        // MoggTV 1.0/1.1 hat Kamera und Mikro im Browser-Profil dauerhaft erlaubt. Das würde die Abfrage
        // überspringen, also weg damit: Die Antwort steht jetzt in settings.json ("mediaAccess").
        async Task ClearStoredMediaPermissionsAsync()
        {
            try
            {
                CoreWebView2Profile profile = core.Profile;
                IReadOnlyList<CoreWebView2PermissionSetting> stored = await profile.GetNonDefaultPermissionSettingsAsync();
                foreach (CoreWebView2PermissionSetting s in stored)
                {
                    if (s.PermissionKind != CoreWebView2PermissionKind.Camera && s.PermissionKind != CoreWebView2PermissionKind.Microphone) continue;
                    await profile.SetPermissionStateAsync(s.PermissionKind, s.PermissionOrigin, CoreWebView2PermissionState.Default);
                }
            }
            catch { }
        }

        // ── Login-Popups (api.ometv.chat → Google/FB/VK) bleiben in der App, normale Links gehen in den Browser ──
        void OnNewWindowRequested(object sender, CoreWebView2NewWindowRequestedEventArgs e)
        {
            string url = e.Uri ?? "";
            CoreWebView2WindowFeatures f = e.WindowFeatures;
            bool scriptedPopup = f != null && (f.HasSize || f.HasPosition);
            bool inApp = url.Length == 0 || url.StartsWith("about:", StringComparison.OrdinalIgnoreCase)
                         || Hosts.IsLogin(url)
                         || (Hosts.IsOmeFamily(url) && !Hosts.IsInfoPage(url))
                         || (scriptedPopup && Hosts.IsWeb(url));
            if (!inApp)
            {
                e.Handled = true;
                App.OpenExternal(url);
                return;
            }
            PopupForm popup = new PopupForm(this, Dark, AfterPopup);
            popup.Attach(env, e, e.GetDeferral());
        }

        void OnNavigationStarting(object sender, CoreWebView2NavigationStartingEventArgs e)
        {
            string url = e.Uri ?? "";
            if (Hosts.IsWeb(url))
            {
                if (!e.IsUserInitiated || Hosts.IsOmeFamily(url) || Hosts.IsLogin(url)) return;
                e.Cancel = true;
                App.OpenExternal(url);
            }
            else if (url.StartsWith("mailto:", StringComparison.OrdinalIgnoreCase))
            {
                e.Cancel = true;
                App.OpenExternal(url);
            }
        }

        // Rechtsklick-Menü entrümpeln + Eintrag fürs Mod-Menü.
        void OnContextMenuRequested(object sender, CoreWebView2ContextMenuRequestedEventArgs e)
        {
            IList<CoreWebView2ContextMenuItem> items = e.MenuItems;
            for (int i = items.Count - 1; i >= 0; i--)
            {
                string n = items[i].Name;
                if (Array.IndexOf(HiddenMenuItems, n) >= 0 || (!devtools && n == "inspectElement")) items.RemoveAt(i);
            }
            for (int i = items.Count - 1; i >= 0; i--)
            {
                bool sep = items[i].Kind == CoreWebView2ContextMenuItemKind.Separator;
                if (sep && (i == 0 || i == items.Count - 1 || items[i - 1].Kind == CoreWebView2ContextMenuItemKind.Separator))
                    items.RemoveAt(i);
            }
            if (items.Count > 0) items.Add(env.CreateContextMenuItem("", null, CoreWebView2ContextMenuItemKind.Separator));
            CoreWebView2ContextMenuItem open = env.CreateContextMenuItem("MoggTV-Menü", null, CoreWebView2ContextMenuItemKind.Command);
            open.CustomItemSelected += (s, a) => { try { core.PostWebMessageAsJson("{\"type\":\"menu\"}"); } catch { } };
            items.Add(open);
        }

        void OnProcessFailed(object sender, CoreWebView2ProcessFailedEventArgs e)
        {
            if (e.ProcessFailedKind == CoreWebView2ProcessFailedKind.RenderProcessExited)
                BeginInvoke((Action)(() => { try { core.Reload(); } catch { } }));
        }

        // ── Fenster ──
        void ApplyNative()
        {
            bool dark = Dark;
            TopMost = settings.Bool("topmost", false);
            BackColor = dark ? App.DarkBg : Color.White;
            web.DefaultBackgroundColor = BackColor;
            if (core != null)
            {
                try { core.Profile.PreferredColorScheme = dark ? CoreWebView2PreferredColorScheme.Dark : CoreWebView2PreferredColorScheme.Auto; }
                catch { }
                ApplyTrackerBlock(settings.Bool("blockTrackers", false));
            }
            if (IsHandleCreated) Native.TitleBar(Handle, dark);
        }

        void SetFullscreen(bool on)
        {
            if (on == fullscreen) return;
            fullscreen = on;
            if (on)
            {
                fsState = WindowState;
                fsBounds = WindowState == FormWindowState.Normal ? Bounds : RestoreBounds;
                WindowState = FormWindowState.Normal;
                FormBorderStyle = FormBorderStyle.None;
                Bounds = Screen.FromHandle(Handle).Bounds;
            }
            else
            {
                FormBorderStyle = FormBorderStyle.Sizable;
                Bounds = fsBounds;
                WindowState = fsState;
            }
            Push(null);
        }

        void PlaceWindow()
        {
            float k = DeviceDpi / 96f;
            MinimumSize = new Size((int)(640 * k), (int)(480 * k));
            StartPosition = FormStartPosition.Manual;
            Rectangle saved = settings.Rect("win");
            if (saved.Width > 0 && IsOnScreen(saved))
            {
                Bounds = saved;
                if (settings.Bool("maximized", false)) WindowState = FormWindowState.Maximized;
                return;
            }
            Rectangle wa = Screen.PrimaryScreen.WorkingArea;
            int w = Math.Min((int)(1280 * k), wa.Width * 92 / 100);
            int h = Math.Min((int)(820 * k), wa.Height * 92 / 100);
            Bounds = new Rectangle(wa.X + (wa.Width - w) / 2, wa.Y + (wa.Height - h) / 2, w, h);
        }

        static bool IsOnScreen(Rectangle r)
        {
            foreach (Screen s in Screen.AllScreens)
            {
                Rectangle i = Rectangle.Intersect(s.WorkingArea, r);
                if (i.Width >= 120 && i.Height >= 80) return true;
            }
            return false;
        }

        protected override void OnHandleCreated(EventArgs e)
        {
            base.OnHandleCreated(e);
            Native.TitleBar(Handle, Dark);
        }

        protected override void OnFormClosing(FormClosingEventArgs e)
        {
            ResolvePerms(false);
            FormWindowState state = fullscreen ? fsState : WindowState;
            Rectangle b = fullscreen ? fsBounds : (WindowState == FormWindowState.Normal ? Bounds : RestoreBounds);
            settings.Values["win"] = new int[] { b.X, b.Y, b.Width, b.Height };
            settings.Values["maximized"] = state == FormWindowState.Maximized;
            settings.Save();
            base.OnFormClosing(e);
        }

        protected override void WndProc(ref Message m)
        {
            if (m.Msg == Native.WM_DPICHANGED && !fullscreen)
            {
                Native.ApplySuggestedRect(Handle, m.LParam);
                m.Result = IntPtr.Zero;
                return;
            }
            base.WndProc(ref m);
        }
    }

    // ─────────────────────────────────────────────────────────────────────
    //  Popup-Fenster für den Login (api.ometv.chat → Google/Facebook/VK)
    // ─────────────────────────────────────────────────────────────────────
    sealed class PopupForm : Form
    {
        readonly WebView2 web = new WebView2();
        readonly bool dark;

        public PopupForm(Form owner, bool dark, Action closed)
        {
            this.dark = dark;
            Owner = owner;
            ShowInTaskbar = false;
            Text = App.Name + " – Login";
            Icon = owner.Icon;
            AutoScaleMode = AutoScaleMode.None;
            BackColor = dark ? App.DarkBg : Color.White;
            StartPosition = FormStartPosition.Manual;
            float k = DeviceDpi / 96f;
            Size = new Size((int)(520 * k), (int)(700 * k));
            CenterOn(owner);
            web.Dock = DockStyle.Fill;
            web.DefaultBackgroundColor = BackColor;
            Controls.Add(web);
            if (closed != null) FormClosed += (s, e) => closed();
        }

        void CenterOn(Form owner)
        {
            Location = new Point(owner.Left + (owner.Width - Width) / 2, owner.Top + Math.Max(0, (owner.Height - Height) / 2));
        }

        public async void Attach(CoreWebView2Environment env, CoreWebView2NewWindowRequestedEventArgs args, CoreWebView2Deferral deferral)
        {
            try
            {
                CoreWebView2WindowFeatures f = args.WindowFeatures;
                if (f != null && f.HasSize && f.Width >= 200 && f.Height >= 200)
                {
                    float k = DeviceDpi / 96f;
                    ClientSize = new Size((int)(f.Width * k), (int)(f.Height * k));
                    if (Owner != null) CenterOn(Owner);
                }
                Show();
                await web.EnsureCoreWebView2Async(env);
                CoreWebView2 c = web.CoreWebView2;
                // Login-Seiten brauchen keine Verbindung zur App
                c.Settings.IsStatusBarEnabled = false;
                c.Settings.IsWebMessageEnabled = false;
                c.Settings.AreHostObjectsAllowed = false;
                c.Settings.AreDevToolsEnabled = false;
                c.WindowCloseRequested += (s, e) => Close();
                c.DocumentTitleChanged += (s, e) => { Text = string.IsNullOrEmpty(c.DocumentTitle) ? App.Name + " – Login" : c.DocumentTitle; };
                c.NewWindowRequested += (s, e) => { e.Handled = true; App.OpenExternal(e.Uri); };
                args.NewWindow = c;
                args.Handled = true;
            }
            catch { Close(); }
            finally { deferral.Complete(); }
        }

        protected override void OnHandleCreated(EventArgs e)
        {
            base.OnHandleCreated(e);
            Native.TitleBar(Handle, dark);
        }
    }

    // ─────────────────────────────────────────────────────────────────────
    //  Domains
    // ─────────────────────────────────────────────────────────────────────
    static class Hosts
    {
        static readonly string[] Ome = { "ome.tv" };
        static readonly string[] OmeFamily = { "ome.tv", "ometv.chat" };          // ometv.chat = Login-API von ome.tv
        static readonly string[] Login = { "google.com", "facebook.com", "fb.com", "vk.com", "vk.ru", "ok.ru", "mail.ru", "apple.com" };
        static readonly string[] InfoPages = { "/rules", "/terms", "/privacy", "/refund", "/contacts", "/faq", "/about", "/blog", "/why-ometv" };

        public static bool IsOme(string url) { return Matches(url, Ome); }
        public static bool IsOmeFamily(string url) { return Matches(url, OmeFamily); }
        public static bool IsLogin(string url) { return Matches(url, Login); }

        public static bool IsWeb(string url)
        {
            return url != null && (url.StartsWith("https://", StringComparison.OrdinalIgnoreCase) || url.StartsWith("http://", StringComparison.OrdinalIgnoreCase));
        }

        static bool Matches(string url, string[] domains)
        {
            Uri u;
            if (!IsWeb(url) || !Uri.TryCreate(url, UriKind.Absolute, out u)) return false;
            string h = u.Host.ToLowerInvariant();
            foreach (string d in domains)
                if (h == d || h.EndsWith("." + d, StringComparison.Ordinal)) return true;
            return false;
        }

        public static bool IsInfoPage(string url)
        {
            Uri u;
            if (!Uri.TryCreate(url, UriKind.Absolute, out u)) return false;
            string p = u.AbsolutePath.ToLowerInvariant();
            foreach (string i in InfoPages)
                if (p == i || p.StartsWith(i + "/", StringComparison.Ordinal) || p.StartsWith(i + ".", StringComparison.Ordinal)) return true;
            return false;
        }
    }

    // ─────────────────────────────────────────────────────────────────────
    //  Einstellungen (Datenordner\settings.json)
    // ─────────────────────────────────────────────────────────────────────
    sealed class Settings
    {
        static readonly string[] HostOnly = { "win", "maximized", "zoom", "mediaAccess", "profileId", "cleanLegacyProfile" };   // mediaAccess ändert die Mod per "access"
        readonly string path = Path.Combine(App.DataDir, "settings.json");
        public Dictionary<string, object> Values = new Dictionary<string, object>();

        public static Settings Load()
        {
            Settings s = new Settings();
            try
            {
                if (File.Exists(s.path))
                {
                    Dictionary<string, object> d = Json.Parse(File.ReadAllText(s.path, Encoding.UTF8));
                    if (d != null) s.Values = d;
                }
            }
            catch { }
            return s;
        }

        public void Save()
        {
            try { File.WriteAllText(path, Json.Write(Values), new UTF8Encoding(false)); } catch { }
        }

        // Werte aus der Mod übernehmen (Fenster-Werte verwaltet nur die App).
        public void Merge(Dictionary<string, object> d)
        {
            if (d == null) return;
            foreach (KeyValuePair<string, object> kv in d)
            {
                if (kv.Key.Length > 40 || Array.IndexOf(HostOnly, kv.Key) >= 0) continue;
                object v = kv.Value;
                string str = v as string;
                if (v is bool || v is int || v is long || v is decimal || v is double || (str != null && str.Length <= 4000))
                    Values[kv.Key] = v;
            }
        }

        public bool Bool(string key, bool fallback)
        {
            object v;
            return Values.TryGetValue(key, out v) && v is bool ? (bool)v : fallback;
        }

        public double Num(string key, double fallback)
        {
            return Json.Num(Values, key, fallback);
        }

        public string Str(string key, string fallback)
        {
            return Json.Str(Values, key) ?? fallback;
        }

        public Rectangle Rect(string key)
        {
            object v;
            IList l;
            if (Values.TryGetValue(key, out v) && (l = v as IList) != null && l.Count == 4)
            {
                try
                {
                    return new Rectangle(Convert.ToInt32(l[0], CultureInfo.InvariantCulture), Convert.ToInt32(l[1], CultureInfo.InvariantCulture),
                                         Convert.ToInt32(l[2], CultureInfo.InvariantCulture), Convert.ToInt32(l[3], CultureInfo.InvariantCulture));
                }
                catch { }
            }
            return Rectangle.Empty;
        }
    }

    static class Json
    {
        static readonly JavaScriptSerializer serializer = new JavaScriptSerializer();

        public static Dictionary<string, object> Parse(string s)
        {
            return string.IsNullOrEmpty(s) ? null : serializer.Deserialize<Dictionary<string, object>>(s);
        }

        public static string Write(object o) { return serializer.Serialize(o); }

        public static double Num(Dictionary<string, object> d, string key, double fallback)
        {
            object v;
            if (d != null && d.TryGetValue(key, out v) && (v is int || v is long || v is decimal || v is double))
                return Convert.ToDouble(v, CultureInfo.InvariantCulture);
            return fallback;
        }

        public static string Str(Dictionary<string, object> d, string key)
        {
            object v;
            return d != null && d.TryGetValue(key, out v) ? v as string : null;
        }

        public static bool Bool(Dictionary<string, object> d, string key, bool fallback)
        {
            object v;
            return d != null && d.TryGetValue(key, out v) && v is bool ? (bool)v : fallback;
        }
    }

    // ─────────────────────────────────────────────────────────────────────
    //  Windows-API: dunkle Titelleiste, DPI-Wechsel, Taskleiste blinken
    // ─────────────────────────────────────────────────────────────────────
    static class Native
    {
        public const int WM_DPICHANGED = 0x02E0;

        [DllImport("dwmapi.dll")]
        static extern int DwmSetWindowAttribute(IntPtr hwnd, int attribute, ref int value, int size);

        [DllImport("user32.dll")]
        static extern bool SetWindowPos(IntPtr hwnd, IntPtr after, int x, int y, int cx, int cy, uint flags);

        [DllImport("user32.dll")]
        static extern bool FlashWindowEx(ref FLASHWINFO info);

        [StructLayout(LayoutKind.Sequential)]
        struct RECT { public int Left, Top, Right, Bottom; }

        [StructLayout(LayoutKind.Sequential)]
        struct FLASHWINFO { public uint cbSize; public IntPtr hwnd; public uint dwFlags; public uint uCount; public uint dwTimeout; }

        public static void TitleBar(IntPtr hwnd, bool dark)
        {
            try
            {
                int on = dark ? 1 : 0;
                DwmSetWindowAttribute(hwnd, 20, ref on, 4);                          // DWMWA_USE_IMMERSIVE_DARK_MODE
                int caption = dark ? Rgb(App.DarkBg) : -1;                            // -1 = Systemfarbe
                DwmSetWindowAttribute(hwnd, 35, ref caption, 4);                      // DWMWA_CAPTION_COLOR (Windows 11)
                int border = dark ? Rgb(Color.FromArgb(38, 38, 46)) : -1;
                DwmSetWindowAttribute(hwnd, 34, ref border, 4);                       // DWMWA_BORDER_COLOR (Windows 11)
            }
            catch { }
        }

        // Beim Verschieben auf einen Monitor mit anderer Skalierung die von Windows vorgeschlagene Größe übernehmen.
        public static void ApplySuggestedRect(IntPtr hwnd, IntPtr lParam)
        {
            RECT r = (RECT)Marshal.PtrToStructure(lParam, typeof(RECT));
            SetWindowPos(hwnd, IntPtr.Zero, r.Left, r.Top, r.Right - r.Left, r.Bottom - r.Top, 0x0014);   // NOZORDER | NOACTIVATE
        }

        // Taskleisten-Symbol blinken lassen, bis das Fenster wieder aktiv ist.
        public static void Flash(IntPtr hwnd)
        {
            FLASHWINFO f = new FLASHWINFO();
            f.cbSize = (uint)Marshal.SizeOf(typeof(FLASHWINFO));
            f.hwnd = hwnd;
            f.dwFlags = 2 | 12;   // FLASHW_TRAY | FLASHW_TIMERNOFG
            f.uCount = 3;
            FlashWindowEx(ref f);
        }

        static int Rgb(Color c) { return c.R | (c.G << 8) | (c.B << 16); }
    }
}
