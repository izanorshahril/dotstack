# Minimal Windows host profile.
# Agent orchestration and development tools run inside WSL2.

[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8

if (Get-Module -ListAvailable PSReadLine) {
    Import-Module PSReadLine
    try {
        Set-PSReadLineOption -PredictionSource HistoryAndPlugin -ErrorAction SilentlyContinue
        Set-PSReadLineOption -PredictionViewStyle InlineView -ErrorAction SilentlyContinue

        # Smart Tab: Accept inline prediction if present; otherwise fallback to normal tab completion
        Set-PSReadLineKeyHandler -Chord Tab -ScriptBlock {
            param($key, $arg)
            $line = $null
            $cursor = $null
            [Microsoft.PowerShell.PSConsoleReadLine]::GetBufferState([ref]$line, [ref]$cursor)
            $prevLine = $line
            $prevCursor = $cursor

            # Try accepting the predictive suggestion
            [Microsoft.PowerShell.PSConsoleReadLine]::AcceptSuggestion($key, $arg)

            # If nothing changed, fallback to standard Tab completion
            [Microsoft.PowerShell.PSConsoleReadLine]::GetBufferState([ref]$line, [ref]$cursor)
            if ($line -eq $prevLine -and $cursor -eq $prevCursor) {
                [Microsoft.PowerShell.PSConsoleReadLine]::TabCompleteNext($key, $arg)
            }
        } -ErrorAction SilentlyContinue
    } catch {
        # Fallback when run in non-interactive / redirected console
    }
}

if (Get-Command starship -ErrorAction SilentlyContinue) {
    Invoke-Expression (&starship init powershell)
}
