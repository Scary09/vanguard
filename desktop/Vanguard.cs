// The Windows app: one window around the game. Every file comes from the "game" folder beside the .exe, nothing from the internet, and no port is opened.
using System; using System.Drawing; using System.IO; using System.Threading; using System.Windows.Forms;
using Microsoft.Web.WebView2.Core; using Microsoft.Web.WebView2.WinForms;
[assembly: System.Reflection.AssemblyTitle("Vanguard")] [assembly: System.Reflection.AssemblyProduct("Vanguard")] [assembly: System.Reflection.AssemblyVersion("1.0.0.0")]

class Game : Form {
    readonly WebView2 web = new WebView2(); bool full;
    Game(bool window) {
        Text = "Vanguard"; BackColor = Color.FromArgb(4, 6, 10); Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); StartPosition = FormStartPosition.CenterScreen; ClientSize = new Size(1280, 720); MinimumSize = new Size(800, 480);
        web.Dock = DockStyle.Fill; web.DefaultBackgroundColor = BackColor; Controls.Add(web); if (!window) Full(true); Load += Start;
    }
    void Full(bool on) { full = on; WindowState = FormWindowState.Normal; FormBorderStyle = on ? FormBorderStyle.None : FormBorderStyle.Sizable; if (on) WindowState = FormWindowState.Maximized; }
    async void Start(object o, EventArgs e) {
        try {
            string home = Path.GetDirectoryName(Application.ExecutablePath), data = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Vanguard");
            var opt = new CoreWebView2EnvironmentOptions("--autoplay-policy=no-user-gesture-required --force_high_performance_gpu " + Environment.GetEnvironmentVariable("VANGUARD_ARGS"));
            await web.EnsureCoreWebView2Async(await CoreWebView2Environment.CreateAsync(null, data, opt));
            var c = web.CoreWebView2; var s = c.Settings; s.AreDefaultContextMenusEnabled = s.AreDevToolsEnabled = s.IsStatusBarEnabled = s.IsZoomControlEnabled = s.AreBrowserAcceleratorKeysEnabled = s.IsSwipeNavigationEnabled = s.IsPinchZoomEnabled = false;
            c.SetVirtualHostNameToFolderMapping("vanguard.example", Path.Combine(home, "game"), CoreWebView2HostResourceAccessKind.Allow);
            await c.AddScriptToExecuteOnDocumentCreatedAsync("addEventListener('keydown', e => { if (e.code === 'F11' || e.code === 'Enter' && e.altKey) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) chrome.webview.postMessage('full'); } }, true)");
            c.WebMessageReceived += (x, m) => { string t = m.TryGetWebMessageAsString(); if (t == "quit") Close(); else if (t == "full") Full(!full); };
            c.NavigationStarting += (x, n) => { if (!n.Uri.StartsWith("https://vanguard.example/")) n.Cancel = true; };
            c.NewWindowRequested += (x, n) => { n.Handled = true; };
            c.ProcessFailed += (x, p) => { if (p.ProcessFailedKind == CoreWebView2ProcessFailedKind.RenderProcessExited) c.Reload(); };
            c.Navigate("https://vanguard.example/index.html"); web.Focus();
        } catch (Exception x) { MessageBox.Show("Vanguard could not start.\n\n" + x.Message, "Vanguard"); Close(); }
    }
    protected override void OnActivated(EventArgs e) { base.OnActivated(e); if (web.CoreWebView2 != null) web.Focus(); }
    [STAThread] static void Main(string[] a) {
        bool first; using (new Mutex(true, "VanguardGame", out first)) { if (!first) return; Application.EnableVisualStyles(); Application.Run(new Game(Array.IndexOf(a, "/window") >= 0)); }
    }
}
