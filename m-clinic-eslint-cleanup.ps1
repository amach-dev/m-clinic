$ErrorActionPreference = "Stop"
$root = (Get-Location).Path
$utf8NoBom = [System.Text.UTF8Encoding]::new($false)
$changedFiles = [System.Collections.Generic.HashSet[string]]::new()
$pendingFiles = @{}

function Replace-Exact {
    param(
        [Parameter(Mandatory = $true)][string]$RelativePath,
        [Parameter(Mandatory = $true)][string]$Old,
        [Parameter(Mandatory = $true)][string]$New,
        [int]$ExpectedMatches = 1
    )

    $fullPath = Join-Path $root $RelativePath
    if (-not (Test-Path -LiteralPath $fullPath -PathType Leaf)) {
        throw "File not found: $RelativePath"
    }

    if ($pendingFiles.ContainsKey($RelativePath)) {
        $entry = $pendingFiles[$RelativePath]
        $content = $entry.Content
        $wasCrLf = $entry.WasCrLf
    } else {
        $content = [System.IO.File]::ReadAllText($fullPath)
        $wasCrLf = $content.Contains("`r`n")
        $content = $content.Replace("`r`n", "`n")
    }
    $Old = $Old.Replace("`r`n", "`n")
    $New = $New.Replace("`r`n", "`n")

    $parts = $content.Split([string[]]@($Old), [System.StringSplitOptions]::None)
    $matches = $parts.Length - 1

    if ($matches -ne $ExpectedMatches) {
        throw "Expected $ExpectedMatches match(es) in $RelativePath, found $matches. No files have been written."
    }

    $updated = $content.Replace($Old, $New)
    $pendingFiles[$RelativePath] = @{ Content = $updated; WasCrLf = $wasCrLf }
    [void]$changedFiles.Add($RelativePath)
}

function Decode-Text {
    param([Parameter(Mandatory = $true)][string]$Encoded)
    return [System.Text.Encoding]::UTF8.GetString(
        [System.Convert]::FromBase64String($Encoded)
    )
}

Replace-Exact "src/components/layout/Sidebar.jsx" (Decode-Text 'ZnVuY3Rpb24gRGVwdEljb24oKSB7CiAgcmV0dXJuICgKICAgIDxzdmcKICAgICAgd2lkdGg9IjIwIgogICAgICBoZWlnaHQ9IjIwIgogICAgICB2aWV3Qm94PSIwIDAgMjQgMjQiCiAgICAgIGZpbGw9Im5vbmUiCiAgICAgIHN0cm9rZT0iY3VycmVudENvbG9yIgogICAgICBzdHJva2VXaWR0aD0iMiIKICAgICAgc3Ryb2tlTGluZWNhcD0icm91bmQiCiAgICAgIHN0cm9rZUxpbmVqb2luPSJyb3VuZCIKICAgID4KICAgICAgPHBhdGggZD0iTTMgOWw5LTcgOSA3djExYTIgMiAwIDAgMS0yIDJINWEyIDIgMCAwIDEtMi0yeiIgLz4KICAgICAgPHBvbHlsaW5lIHBvaW50cz0iOSAyMiA5IDEyIDE1IDEyIDE1IDIyIiAvPgogICAgPC9zdmc+CiAgKTsKfQo=') (Decode-Text '')
Replace-Exact "src/components/ui/Input.jsx" (Decode-Text 'aW1wb3J0IHsgZm9yd2FyZFJlZiwgdXNlU3RhdGUsIHVzZUlkIH0gZnJvbSAicmVhY3QiOw==') (Decode-Text 'aW1wb3J0IHsgZm9yd2FyZFJlZiwgdXNlSWQgfSBmcm9tICJyZWFjdCI7')
Replace-Exact "src/context/LanguageContext.jsx" (Decode-Text 'aW1wb3J0IHsKICBERUZBVUxUX0xBTkdVQUdFLAogIExBTkdVQUdFUywKfSBmcm9tICIuLi9pMThuL2xhbmd1YWdlcyI7') (Decode-Text 'aW1wb3J0IHsKICBMQU5HVUFHRVMsCn0gZnJvbSAiLi4vaTE4bi9sYW5ndWFnZXMiOw==')
Replace-Exact "src/features/notifications/components/NotificationItem.jsx" (Decode-Text 'aW1wb3J0IEJhZGdlIGZyb20gIi4uLy4uLy4uL2NvbXBvbmVudHMvdWkvQmFkZ2UiOw==') (Decode-Text '')
Replace-Exact "src/features/notifications/components/NotificationItem.jsx" (Decode-Text 'Y29uc3QgU0VWRVJJVFlfVkFSSUFOVFMgPSB7CiAgaW5mbzogImluZm8iLAogIHN1Y2Nlc3M6ICJzdWNjZXNzIiwKICB3YXJuaW5nOiAid2FybmluZyIsCiAgZXJyb3I6ICJkYW5nZXIiLAogIG5ldXRyYWw6ICJkZWZhdWx0IiwKfTsK') (Decode-Text '')
Replace-Exact "src/features/visits/print/printPrescription.js" (Decode-Text 'ICBjb25zdCB1c2FnZUR1cmF0aW9uUHJlZml4ID0gdCgicHJpbnRQcmVzY3JpcHRpb24uZm9yIiwgewogICAgZHVyYXRpb246ICJ7e2R1cmF0aW9ufX0iLAogICAgaW50ZXJwb2xhdGlvbjogewogICAgICBlc2NhcGVWYWx1ZTogZmFsc2UsCiAgICB9LAogIH0pOwo=') (Decode-Text '')
Replace-Exact "src/hooks/usePatientProfile.js" (Decode-Text 'aW1wb3J0IHsgdXNlTmF2aWdhdGUgfSBmcm9tICJyZWFjdC1yb3V0ZXItZG9tIjs=') (Decode-Text '')
Replace-Exact "src/hooks/usePatientProfile.js" (Decode-Text 'ICBjb25zdCBuYXZpZ2F0ZSA9IHVzZU5hdmlnYXRlKCk7Cg==') (Decode-Text '')
Replace-Exact "src/pages/settings/UsersSettings.jsx" (Decode-Text 'aW1wb3J0IHsgdXNlRWZmZWN0LCB1c2VNZW1vLCB1c2VSZWYsIHVzZVN0YXRlIH0gZnJvbSAicmVhY3QiOw==') (Decode-Text 'aW1wb3J0IHsgdXNlTWVtbywgdXNlUmVmLCB1c2VTdGF0ZSB9IGZyb20gInJlYWN0Ijs=')
Replace-Exact "src/features/appointments/components/AddAppointmentModal.jsx" (Decode-Text 'ICBjb25zdCBbcGF0aWVudE9wdGlvbnMsIHNldFBhdGllbnRPcHRpb25zXSA9IHVzZVN0YXRlKFtdKTs=') (Decode-Text 'ICBjb25zdCB7IHJlc2V0LCBzZXRWYWx1ZSB9ID0gbWV0aG9kczsKCiAgY29uc3QgW3BhdGllbnRPcHRpb25zLCBzZXRQYXRpZW50T3B0aW9uc10gPSB1c2VTdGF0ZShbXSk7')
Replace-Exact "src/features/appointments/components/AddAppointmentModal.jsx" (Decode-Text 'ICAgIG1ldGhvZHMucmVzZXQoewogICAgICBwYXRpZW50SWQ6ICIiLA==') (Decode-Text 'ICAgIHJlc2V0KHsKICAgICAgcGF0aWVudElkOiAiIiw=')
Replace-Exact "src/features/appointments/components/AddAppointmentModal.jsx" (Decode-Text 'ICB9LCBbb3BlbiwgZGVmYXVsdERhdGUsIHRvZGF5RGF0ZUtleSwgbWV0aG9kcy5yZXNldF0pOw==') (Decode-Text 'ICB9LCBbb3BlbiwgZGVmYXVsdERhdGUsIHRvZGF5RGF0ZUtleSwgcmVzZXRdKTs=')
Replace-Exact "src/features/appointments/components/AddAppointmentModal.jsx" (Decode-Text 'ICAgIGlmICghZG9jdG9ySXNBdmFpbGFibGUpIHsKICAgICAgbWV0aG9kcy5zZXRWYWx1ZSgiZG9jdG9ySWQiLCAiIiwgewogICAgICAgIHNob3VsZFZhbGlkYXRlOiB0cnVlLAogICAgICB9KTsKICAgICAgbWV0aG9kcy5zZXRWYWx1ZSgiZG9jdG9yU2VhcmNoIiwgIiIpOwogICAgfQ==') (Decode-Text 'ICAgIGlmICghZG9jdG9ySXNBdmFpbGFibGUpIHsKICAgICAgc2V0VmFsdWUoImRvY3RvcklkIiwgIiIsIHsKICAgICAgICBzaG91bGRWYWxpZGF0ZTogdHJ1ZSwKICAgICAgfSk7CiAgICAgIHNldFZhbHVlKCJkb2N0b3JTZWFyY2giLCAiIik7CiAgICB9')
Replace-Exact "src/features/appointments/components/AddAppointmentModal.jsx" (Decode-Text 'ICAgIG1ldGhvZHMuc2V0VmFsdWUs') (Decode-Text 'ICAgIHNldFZhbHVlLA==')
Replace-Exact "src/features/doctors/components/DoctorModal.jsx" (Decode-Text 'ICB1c2VFZmZlY3QoKCkgPT4gewogICAgaWYgKCFvcGVuKSByZXR1cm47CgogICAgc2V0RXJyb3IobnVsbCk7') (Decode-Text 'ICBjb25zdCB7IHJlc2V0IH0gPSBtZXRob2RzOwoKICB1c2VFZmZlY3QoKCkgPT4gewogICAgaWYgKCFvcGVuKSByZXR1cm47CgogICAgc2V0RXJyb3IobnVsbCk7')
Replace-Exact "src/features/doctors/components/DoctorModal.jsx" (Decode-Text 'ICAgIG1ldGhvZHMucmVzZXQoCiAgICAgIGRvY3Rvcg==') (Decode-Text 'ICAgIHJlc2V0KAogICAgICBkb2N0b3I=')
Replace-Exact "src/features/doctors/components/DoctorModal.jsx" (Decode-Text 'ICB9LCBbb3BlbiwgZG9jdG9yLCBtZXRob2RzLnJlc2V0XSk7') (Decode-Text 'ICB9LCBbb3BlbiwgZG9jdG9yLCByZXNldF0pOw==')
Replace-Exact "src/features/doctors/components/DoctorUserLinkModal.jsx" (Decode-Text 'ICBjb25zdCBtZXRob2RzID0gdXNlRm9ybSh7IGRlZmF1bHRWYWx1ZXM6IHsgdXNlcklkOiAiIiB9IH0pOwo=') (Decode-Text 'ICBjb25zdCBtZXRob2RzID0gdXNlRm9ybSh7IGRlZmF1bHRWYWx1ZXM6IHsgdXNlcklkOiAiIiB9IH0pOwogIGNvbnN0IHsgcmVzZXQgfSA9IG1ldGhvZHM7Cg==')
Replace-Exact "src/features/doctors/components/DoctorUserLinkModal.jsx" (Decode-Text 'ICAgIG1ldGhvZHMucmVzZXQoewogICAgICB1c2VySWQ6') (Decode-Text 'ICAgIHJlc2V0KHsKICAgICAgdXNlcklkOg==')
Replace-Exact "src/features/doctors/components/DoctorUserLinkModal.jsx" (Decode-Text 'ICB9LCBbb3BlbiwgZG9jdG9yLCBtZXRob2RzLnJlc2V0LCB0XSk7') (Decode-Text 'ICB9LCBbb3BlbiwgZG9jdG9yLCByZXNldCwgdF0pOw==')
Replace-Exact "src/components/ui/Dropdown.jsx" (Decode-Text 'aW1wb3J0IHsgdXNlU3RhdGUsIHVzZVJlZiwgdXNlRWZmZWN0IH0gZnJvbSAicmVhY3QiOw==') (Decode-Text 'aW1wb3J0IHsgdXNlU3RhdGUsIHVzZVJlZiwgdXNlRWZmZWN0LCB1c2VDYWxsYmFjayB9IGZyb20gInJlYWN0Ijs=')
Replace-Exact "src/components/ui/Dropdown.jsx" (Decode-Text 'ICBmdW5jdGlvbiB1cGRhdGVNZW51UG9zaXRpb24oKSB7CiAgICBpZiAoIXRyaWdnZXJSZWYuY3VycmVudCkgcmV0dXJuOwoKICAgIGNvbnN0IHRyaWdnZXJSZWN0ID0gdHJpZ2dlclJlZi5jdXJyZW50LmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpOwogICAgY29uc3QgbWVudVdpZHRoID0gbWVudVJlZi5jdXJyZW50Py5vZmZzZXRXaWR0aCA/PyAyMjQ7CiAgICBjb25zdCBsZWZ0ID0KICAgICAgYWxpZ24gPT09ICJyaWdodCIgPyB0cmlnZ2VyUmVjdC5yaWdodCAtIG1lbnVXaWR0aCA6IHRyaWdnZXJSZWN0LmxlZnQ7CgogICAgc2V0TWVudVBvc2l0aW9uKHsKICAgICAgbGVmdCwKICAgICAgdG9wOiB0cmlnZ2VyUmVjdC5ib3R0b20gKyBvZmZzZXQsCiAgICB9KTsKICB9') (Decode-Text 'ICBjb25zdCB1cGRhdGVNZW51UG9zaXRpb24gPSB1c2VDYWxsYmFjaygoKSA9PiB7CiAgICBpZiAoIXRyaWdnZXJSZWYuY3VycmVudCkgcmV0dXJuOwoKICAgIGNvbnN0IHRyaWdnZXJSZWN0ID0gdHJpZ2dlclJlZi5jdXJyZW50LmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpOwogICAgY29uc3QgbWVudVdpZHRoID0gbWVudVJlZi5jdXJyZW50Py5vZmZzZXRXaWR0aCA/PyAyMjQ7CiAgICBjb25zdCBsZWZ0ID0KICAgICAgYWxpZ24gPT09ICJyaWdodCIgPyB0cmlnZ2VyUmVjdC5yaWdodCAtIG1lbnVXaWR0aCA6IHRyaWdnZXJSZWN0LmxlZnQ7CgogICAgc2V0TWVudVBvc2l0aW9uKHsKICAgICAgbGVmdCwKICAgICAgdG9wOiB0cmlnZ2VyUmVjdC5ib3R0b20gKyBvZmZzZXQsCiAgICB9KTsKICB9LCBbYWxpZ24sIG9mZnNldF0pOw==')
Replace-Exact "src/components/ui/Dropdown.jsx" (Decode-Text 'ICB9LCBbb3Blbl0pOw==') (Decode-Text 'ICB9LCBbb3BlbiwgdXBkYXRlTWVudVBvc2l0aW9uXSk7')
Replace-Exact "src/components/ui/Table.jsx" (Decode-Text 'ICAgICAgbGV0IGNtcCA9IDA7CiAgICAgIGlmICh0eXBlb2YgYVZhbCA9PT0gIm51bWJlciIgJiYgdHlwZW9mIGJWYWwgPT09ICJudW1iZXIiKSB7CiAgICAgICAgY21wID0gYVZhbCAtIGJWYWw7CiAgICAgIH0gZWxzZSB7CiAgICAgICAgY21wID0gU3RyaW5nKGFWYWwpLmxvY2FsZUNvbXBhcmUoU3RyaW5nKGJWYWwpKTsKICAgICAgfQ==') (Decode-Text 'ICAgICAgY29uc3QgY21wID0KICAgICAgICB0eXBlb2YgYVZhbCA9PT0gIm51bWJlciIgJiYgdHlwZW9mIGJWYWwgPT09ICJudW1iZXIiCiAgICAgICAgICA/IGFWYWwgLSBiVmFsCiAgICAgICAgICA6IFN0cmluZyhhVmFsKS5sb2NhbGVDb21wYXJlKFN0cmluZyhiVmFsKSk7')
Replace-Exact "src/hooks/useAppointments.js" (Decode-Text 'ICAgIH0gY2F0Y2ggKGVycikgewogICAgICBzZXRFcnJvcigiRmFpbGVkIHRvIHVwZGF0ZSBzdGF0dXMuIik7') (Decode-Text 'ICAgIH0gY2F0Y2ggewogICAgICBzZXRFcnJvcigiRmFpbGVkIHRvIHVwZGF0ZSBzdGF0dXMuIik7')
Replace-Exact "src/hooks/useCreateVisit.js" (Decode-Text 'ICAgIGxldCB2YWxpZGF0aW9uRXJyb3IgPSBudWxsOw==') (Decode-Text 'ICAgIGxldCB2YWxpZGF0aW9uRXJyb3I7')
Replace-Exact "src/hooks/useCreateVisit.js" (Decode-Text 'ICAgICAgZGVmYXVsdDoKICAgICAgICB2YWxpZGF0aW9uRXJyb3IgPSBudWxsOw==') (Decode-Text 'ICAgICAgZGVmYXVsdDoKICAgICAgICBicmVhazs=')
Replace-Exact "src/hooks/useNotifications.js" (Decode-Text 'Y29uc3QgTk9USUZJQ0FUSU9OU19VUERBVEVEX0VWRU5UID0gImNsaW5pYzpub3RpZmljYXRpb25zLXVwZGF0ZWQiOw==') (Decode-Text 'ZnVuY3Rpb24gaW52YWxpZGF0ZVJlcXVlc3RTZXF1ZW5jZShzZXF1ZW5jZVJlZikgewogIHNlcXVlbmNlUmVmLmN1cnJlbnQgKz0gMTsKfQoKY29uc3QgTk9USUZJQ0FUSU9OU19VUERBVEVEX0VWRU5UID0gImNsaW5pYzpub3RpZmljYXRpb25zLXVwZGF0ZWQiOw==')
Replace-Exact "src/hooks/useNotifications.js" (Decode-Text 'ICAgICAgcmVxdWVzdElkUmVmLmN1cnJlbnQrKzs=') (Decode-Text 'ICAgICAgaW52YWxpZGF0ZVJlcXVlc3RTZXF1ZW5jZShyZXF1ZXN0SWRSZWYpOw==') -ExpectedMatches 2
Replace-Exact "src/hooks/useReports.js" (Decode-Text 'ZXhwb3J0IGRlZmF1bHQgZnVuY3Rpb24gdXNlUmVwb3J0cyhwZXJpb2QgPSBERUZBVUxUX1BFUklPRCkgew==') (Decode-Text 'ZXhwb3J0IGRlZmF1bHQgZnVuY3Rpb24gdXNlUmVwb3J0cyhwZXJpb2QgPSBERUZBVUxUX1BFUklPRCkgewogIGNvbnN0IHN0YXJ0RGF0ZSA9IHBlcmlvZD8uc3RhcnREYXRlOwogIGNvbnN0IGVuZERhdGUgPSBwZXJpb2Q/LmVuZERhdGU7')
Replace-Exact "src/hooks/useReports.js" (Decode-Text 'ICAgIGlmICghcGVyaW9kPy5zdGFydERhdGUgfHwgIXBlcmlvZD8uZW5kRGF0ZSkgew==') (Decode-Text 'ICAgIGlmICghc3RhcnREYXRlIHx8ICFlbmREYXRlKSB7')
Replace-Exact "src/hooks/useReports.js" (Decode-Text 'ICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGdldFJlcG9ydHMocGVyaW9kKTs=') (Decode-Text 'ICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGdldFJlcG9ydHMoeyBzdGFydERhdGUsIGVuZERhdGUgfSk7')
Replace-Exact "src/hooks/useReports.js" (Decode-Text 'ICB9LCBbcGVyaW9kPy5zdGFydERhdGUsIHBlcmlvZD8uZW5kRGF0ZV0pOw==') (Decode-Text 'ICB9LCBbc3RhcnREYXRlLCBlbmREYXRlXSk7')
Replace-Exact "src/pages/Profile.jsx" (Decode-Text 'Y29uc3QgUEVSTUlTU0lPTl9HUk9VUF9PUkRFUiA9IFBFUk1JU1NJT05fR1JPVVBTLm1hcCgoZ3JvdXApID0+IGdyb3VwLmtleSk7') (Decode-Text 'Y29uc3QgRU1QVFlfUEVSTUlTU0lPTlMgPSBbXTsKY29uc3QgUEVSTUlTU0lPTl9HUk9VUF9PUkRFUiA9IFBFUk1JU1NJT05fR1JPVVBTLm1hcCgoZ3JvdXApID0+IGdyb3VwLmtleSk7')
Replace-Exact "src/pages/Profile.jsx" (Decode-Text 'ICBjb25zdCBwZXJtaXNzaW9ucyA9IHVzZXI/LnBlcm1pc3Npb25zID8/IFtdOw==') (Decode-Text 'ICBjb25zdCBwZXJtaXNzaW9ucyA9IHVzZXI/LnBlcm1pc3Npb25zID8/IEVNUFRZX1BFUk1JU1NJT05TOw==')
Replace-Exact "src/pages/Appointments.jsx" (Decode-Text 'ICAgIHRyeSB7CiAgICAgIGF3YWl0IGFkZEFwcG9pbnRtZW50KGRhdGEpOwogICAgfSBjYXRjaCAoZXJyKSB7CiAgICAgIHRocm93IGVycjsKICAgIH0gZmluYWxseSB7') (Decode-Text 'ICAgIHRyeSB7CiAgICAgIGF3YWl0IGFkZEFwcG9pbnRtZW50KGRhdGEpOwogICAgfSBmaW5hbGx5IHs=')
Replace-Exact "src/pages/Patients.jsx" (Decode-Text 'ICAgIHRyeSB7CiAgICAgIGF3YWl0IGFkZFBhdGllbnQoZGF0YSk7CiAgICB9IGNhdGNoIChlcnIpIHsKICAgICAgdGhyb3cgZXJyOwogICAgfSBmaW5hbGx5IHs=') (Decode-Text 'ICAgIHRyeSB7CiAgICAgIGF3YWl0IGFkZFBhdGllbnQoZGF0YSk7CiAgICB9IGZpbmFsbHkgew==')
Replace-Exact "src/pages/Billing.jsx" (Decode-Text 'ICAgIGJpbGxzLAogICAgdG90YWwsCiAgICB0b3RhbFBhZ2VzLA==') (Decode-Text 'ICAgIGJpbGxzLAogICAgdG90YWxQYWdlcyw=')
Replace-Exact "src/pages/DoctorTimeOffs.jsx" (Decode-Text 'ICBjb25zdCBbcGFnZSwgc2V0UGFnZV0gPSB1c2VTdGF0ZSgxKTsKICBjb25zdCBbdG90YWxDb3VudCwgc2V0VG90YWxDb3VudF0gPSB1c2VTdGF0ZSgwKTsKICBjb25zdCBbdG90YWxQYWdlcywgc2V0VG90YWxQYWdlc10gPSB1c2VTdGF0ZSgwKTs=') (Decode-Text 'ICBjb25zdCBbcGFnZSwgc2V0UGFnZV0gPSB1c2VTdGF0ZSgxKTsKICBjb25zdCBbdG90YWxQYWdlcywgc2V0VG90YWxQYWdlc10gPSB1c2VTdGF0ZSgwKTs=')
Replace-Exact "src/pages/DoctorTimeOffs.jsx" (Decode-Text 'ICAgICAgICAgIHNldFRpbWVPZmZzKHJlc3VsdC50aW1lT2Zmcyk7CiAgICAgICAgICBzZXRUb3RhbENvdW50KHJlc3VsdC50b3RhbENvdW50KTsKICAgICAgICAgIHNldFRvdGFsUGFnZXMocmVzdWx0LnRvdGFsUGFnZXMpOw==') (Decode-Text 'ICAgICAgICAgIHNldFRpbWVPZmZzKHJlc3VsdC50aW1lT2Zmcyk7CiAgICAgICAgICBzZXRUb3RhbFBhZ2VzKHJlc3VsdC50b3RhbFBhZ2VzKTs=')
Replace-Exact "src/pages/Setup.jsx" (Decode-Text 'aW1wb3J0IHsgdXNlRWZmZWN0LCB1c2VNZW1vLCB1c2VTdGF0ZSB9IGZyb20gInJlYWN0Ijs=') (Decode-Text 'aW1wb3J0IHsgdXNlQ2FsbGJhY2ssIHVzZUVmZmVjdCwgdXNlTWVtbywgdXNlU3RhdGUgfSBmcm9tICJyZWFjdCI7')
Replace-Exact "src/pages/Setup.jsx" (Decode-Text 'ICB1c2VFZmZlY3QoKCkgPT4gewogICAgY2hlY2tJbml0aWFsaXphdGlvbigpOwogIH0sIFtdKTsKCiAgYXN5bmMgZnVuY3Rpb24gY2hlY2tJbml0aWFsaXphdGlvbigpIHs=') (Decode-Text 'ICBjb25zdCBjaGVja0luaXRpYWxpemF0aW9uID0gdXNlQ2FsbGJhY2soYXN5bmMgKCkgPT4gew==')
Replace-Exact "src/pages/Setup.jsx" (Decode-Text 'ICB9CgogIGFzeW5jIGZ1bmN0aW9uIGhhbmRsZVN1Ym1pdCh2YWx1ZXMpIHs=') (Decode-Text 'ICB9LCBbdF0pOwoKICB1c2VFZmZlY3QoKCkgPT4gewogICAgY2hlY2tJbml0aWFsaXphdGlvbigpOwogIH0sIFtjaGVja0luaXRpYWxpemF0aW9uXSk7CgogIGFzeW5jIGZ1bmN0aW9uIGhhbmRsZVN1Ym1pdCh2YWx1ZXMpIHs=')
Replace-Exact "src/pages/settings/BackupsSettings.jsx" (Decode-Text 'ICAgICAgaGFuZGxlRG93bmxvYWQsCiAgICAgIGkxOG4ucmVzb2x2ZWRMYW5ndWFnZSw=') (Decode-Text 'ICAgICAgaGFuZGxlRG93bmxvYWQsCiAgICAgIHNldFBlbmRpbmdEZWxldGUsCiAgICAgIGkxOG4ucmVzb2x2ZWRMYW5ndWFnZSw=')
Replace-Exact "src/services/appointmentService.js" (Decode-Text 'ICAgIHRocm93IG5ldyBFcnJvcihtZXNzYWdlKTs=') (Decode-Text 'ICAgIHRocm93IG5ldyBFcnJvcihtZXNzYWdlLCB7IGNhdXNlOiBlcnJvciB9KTs=') -ExpectedMatches 2
Replace-Exact "src/services/appointmentService.js" (Decode-Text 'ICAgIHRocm93IG5ldyBFcnJvcigKICAgICAgdHlwZW9mIGRldGFpbCA9PT0gInN0cmluZyIKICAgICAgICA/IGRldGFpbAogICAgICAgIDogIkZhaWxlZCB0byB1cGRhdGUgYXBwb2ludG1lbnQgc3RhdHVzLiIKICAgICk7') (Decode-Text 'ICAgIHRocm93IG5ldyBFcnJvcigKICAgICAgdHlwZW9mIGRldGFpbCA9PT0gInN0cmluZyIKICAgICAgICA/IGRldGFpbAogICAgICAgIDogIkZhaWxlZCB0byB1cGRhdGUgYXBwb2ludG1lbnQgc3RhdHVzLiIsCiAgICAgIHsgY2F1c2U6IGVycm9yIH0sCiAgICApOw==')
Replace-Exact "src/services/appointmentService.js" (Decode-Text 'ICAgIHRocm93IG5ldyBFcnJvcigKICAgICAgdHlwZW9mIGRldGFpbCA9PT0gInN0cmluZyIKICAgICAgICA/IGRldGFpbAogICAgICAgIDogIkZhaWxlZCB0byBkZWxldGUgYXBwb2ludG1lbnQuIgogICAgKTs=') (Decode-Text 'ICAgIHRocm93IG5ldyBFcnJvcigKICAgICAgdHlwZW9mIGRldGFpbCA9PT0gInN0cmluZyIKICAgICAgICA/IGRldGFpbAogICAgICAgIDogIkZhaWxlZCB0byBkZWxldGUgYXBwb2ludG1lbnQuIiwKICAgICAgeyBjYXVzZTogZXJyb3IgfSwKICAgICk7')
Replace-Exact "src/services/appointmentService.js" (Decode-Text 'ICAgICAgdGhyb3cgbmV3IEVycm9yKCJBcHBvaW50bWVudCBub3QgZm91bmQuIik7') (Decode-Text 'ICAgICAgdGhyb3cgbmV3IEVycm9yKCJBcHBvaW50bWVudCBub3QgZm91bmQuIiwgeyBjYXVzZTogZXJyb3IgfSk7')
Replace-Exact "src/services/appointmentService.js" (Decode-Text 'ICAgICAgdGhyb3cgbmV3IEVycm9yKGVycm9yLnJlc3BvbnNlLmRhdGEuZGV0YWlsKTs=') (Decode-Text 'ICAgICAgdGhyb3cgbmV3IEVycm9yKGVycm9yLnJlc3BvbnNlLmRhdGEuZGV0YWlsLCB7IGNhdXNlOiBlcnJvciB9KTs=')
Replace-Exact "src/services/billingService.js" (Decode-Text 'ICAgIHRocm93IG5ldyBFcnJvcihtZXNzYWdlKTs=') (Decode-Text 'ICAgIHRocm93IG5ldyBFcnJvcihtZXNzYWdlLCB7IGNhdXNlOiBlcnJvciB9KTs=')
Replace-Exact "src/services/billingService.js" (Decode-Text 'ICAgIHRocm93IG5ldyBFcnJvcigKICAgICAgdHlwZW9mIGRldGFpbCA9PT0gInN0cmluZyIKICAgICAgICA/IGRldGFpbAogICAgICAgIDogIkZhaWxlZCB0byB1cGRhdGUgYmlsbGluZyBhbW91bnQuIgogICAgKTs=') (Decode-Text 'ICAgIHRocm93IG5ldyBFcnJvcigKICAgICAgdHlwZW9mIGRldGFpbCA9PT0gInN0cmluZyIKICAgICAgICA/IGRldGFpbAogICAgICAgIDogIkZhaWxlZCB0byB1cGRhdGUgYmlsbGluZyBhbW91bnQuIiwKICAgICAgeyBjYXVzZTogZXJyb3IgfSwKICAgICk7')
Replace-Exact "src/services/bootstrapService.js" (Decode-Text 'ICAgIHRocm93IG5ldyBFcnJvcigKICAgICAgZ2V0RXJyb3JNZXNzYWdlKGVycm9yLCAiRmFpbGVkIHRvIGNyZWF0ZSBpbml0aWFsIGFkbWluIGFjY291bnQuIikKICAgICk7') (Decode-Text 'ICAgIHRocm93IG5ldyBFcnJvcigKICAgICAgZ2V0RXJyb3JNZXNzYWdlKGVycm9yLCAiRmFpbGVkIHRvIGNyZWF0ZSBpbml0aWFsIGFkbWluIGFjY291bnQuIiksCiAgICAgIHsgY2F1c2U6IGVycm9yIH0sCiAgICApOw==')
Replace-Exact "src/services/patientService.js" (Decode-Text 'ICAgICAgICB0aHJvdyBuZXcgRXJyb3IoIlBhdGllbnQgbm90IGZvdW5kIik7') (Decode-Text 'ICAgICAgICB0aHJvdyBuZXcgRXJyb3IoIlBhdGllbnQgbm90IGZvdW5kIiwgeyBjYXVzZTogZXJyb3IgfSk7')
Replace-Exact "src/services/visitService.js" (Decode-Text 'ICAgIHRocm93IG5ldyBFcnJvcihtZXNzYWdlKTs=') (Decode-Text 'ICAgIHRocm93IG5ldyBFcnJvcihtZXNzYWdlLCB7IGNhdXNlOiBlcnJvciB9KTs=')

foreach ($relativePath in $pendingFiles.Keys) {
    $fullPath = Join-Path $root $relativePath
    $entry = $pendingFiles[$relativePath]
    $content = $entry.Content
    if ($entry.WasCrLf) {
        $content = $content.Replace("`n", "`r`n")
    }
    [System.IO.File]::WriteAllText($fullPath, $content, $utf8NoBom)
}

Write-Host ""
Write-Host "Updated $($changedFiles.Count) files:"
$changedFiles | Sort-Object | ForEach-Object { Write-Host " - $_" }
Write-Host ""
Write-Host "Now run: npm run lint"
