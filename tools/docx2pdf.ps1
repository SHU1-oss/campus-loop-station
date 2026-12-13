param(
    [Parameter(Mandatory=$true)][string]$Docx,
    [Parameter(Mandatory=$true)][string]$Pdf
)

$ErrorActionPreference = "Stop"
$docx = (Resolve-Path -LiteralPath $Docx).Path
$pdf = [System.IO.Path]::GetFullPath($Pdf)

$w = New-Object -ComObject Word.Application
$w.Visible = $false
$w.DisplayAlerts = 0

try {
    $d = $w.Documents.Open($docx, $false, $false)
    $d.Fields.Update() | Out-Null
    for ($i = 1; $i -le $d.TablesOfContents.Count; $i++) {
        $d.TablesOfContents.Item($i).Update() | Out-Null
    }

    foreach ($name in @("TOC 1", "TOC 2")) {
        $st = $null
        try {
            $st = $d.Styles.Item($name)
        } catch {
            Write-Output ("style skip: " + $name)
        }
        if ($null -ne $st) {
            $st.ParagraphFormat.LineSpacingRule = 0
            $st.ParagraphFormat.SpaceBefore = 0
            $st.ParagraphFormat.SpaceAfter = 0
            $st.Font.Name = "微软雅黑"
            if ($name -eq "TOC 1") {
                $st.Font.Size = 9.0
                $st.ParagraphFormat.LeftIndent = 0
            } else {
                $st.Font.Size = 8.5
                $st.ParagraphFormat.LeftIndent = $w.CentimetersToPoints(0.4)
            }
        }
    }

    for ($i = 1; $i -le $d.TablesOfContents.Count; $i++) {
        $d.TablesOfContents.Item($i).Update() | Out-Null
    }

    Write-Output ("PAGES=" + $d.ComputeStatistics(2))
    $d.Save()
    $d.SaveAs2($pdf, 17)
    $d.Close(0)
} finally {
    $w.Quit()
}

Write-Output "PDF_OK $pdf"
