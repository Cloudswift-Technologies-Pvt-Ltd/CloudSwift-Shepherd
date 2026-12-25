namespace Shepherd.App;

internal static class Program
{
    [STAThread]
    private static void Main()
    {
        // One copy per signed-in user.
        using var single = new Mutex(true, @"Local\CloudSwift.Shepherd", out var isFirst);
        if (!isFirst)
            return;

        ApplicationConfiguration.Initialize();
        Application.Run(new TrayApp());
    }
}
