namespace Shepherd.App;

/// <summary>The icon near the clock. It must always show whether monitoring is on.</summary>
internal sealed class TrayApp : ApplicationContext
{
    private readonly NotifyIcon _icon;

    public TrayApp()
    {
        var menu = new ContextMenuStrip();
        menu.Items.Add(new ToolStripMenuItem("Not monitoring") { Enabled = false });
        menu.Items.Add(new ToolStripSeparator());
        menu.Items.Add("Exit", null, (_, _) => ExitThread());

        _icon = new NotifyIcon
        {
            Icon = SystemIcons.Application,
            Text = "Shepherd: not monitoring",
            ContextMenuStrip = menu,
            Visible = true,
        };
    }

    protected override void Dispose(bool disposing)
    {
        if (disposing)
        {
            _icon.Visible = false;
            _icon.ContextMenuStrip?.Dispose();
            _icon.Dispose();
        }
        base.Dispose(disposing);
    }
}
