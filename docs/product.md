# Product spec

A simple shift and activity tool for about 10 CloudSwift employees. It is not meant to compete with large monitoring products.

## First release

### 1. Employees and shifts
- Admin login. Add, edit and deactivate employees
- Name, email, employee ID, team and manager
- Shift start and end times and work days for each person, including overnight shifts
- Temporary password that must be changed at first login
- Laptop connected or not, app version, last connection and consent status

### 2. Windows app
- Sign in, sign out, **Start shift** and **End shift**
- A reminder when the shift should start
- Always-visible icon showing whether monitoring is on
- **Start break** and **End break**, with a reason
- Today's shift, hours worked, idle time and connection status
- What is recorded, and the employee's agreement
- Signed updates

### 3. Activity
| Measure | Meaning |
|---|---|
| Active | Keyboard or mouse used within the idle limit |
| Idle | No input for longer than the idle limit (starts at 5 minutes, can be changed) |
| Locked | Windows is locked |
| Break | Between Start break and End break |
| Missing | Shift time that nothing above accounts for |
| App time | Time each app was in front |

It must handle sleep, restarts and lost internet, never count time twice, and stop by itself at shift end.

**Active time is not the same as productive time.** Calls, reading and meetings can look idle.

### 4. Breaks and gaps
- Reasons: lunch, personal break, internet issue, system issue, meeting, other
- Gaps over 15 minutes are found automatically
- The manager sees break history, and approves or rejects break reasons
- The employee explains a gap, the manager approves or rejects it, and the history is kept

### 5. Live team page
- Counts: total employees, working, idle, on break, locked, offline, late and not started
- For each person: status, current app, time in it, shift, hours today and last activity
- Refreshes every 30 to 60 seconds. No live screen viewing

### 6. Daily report
Employee, planned shift, actual start and finish, total time, active, idle, locked, break and missing time, time per app, explanations and approvals. Download as PDF, Excel or CSV.

### 7. Monday to Friday reports
- **Each employee:** attendance, hours, and daily active, idle and break time, apps, missing time and approvals
- **Team:** total and average hours, attendance, missed shifts, idle trend, apps and breaks

### 8. Security and privacy
Built from the first week, not added at the end: roles, employees' access to their own data, access log, encryption, limits on who can download reports, session expiry, consent records, correction requests and automatic deletion.

## After the pilot

- **Websites and tab titles.** Chrome and Edge extension: site name, cleaned-up tab title and time. Skips private windows, banking and health sites.
- **List of all open apps.** Show the apps that are open, not only the one in front.
- **Meetings and calls.** Stop calls and meetings showing as idle.
- **Google and Microsoft sign-in.** Let people sign in with their work account.
- **Alerts and weekly emails.** Tell admins and managers about late or missing shifts, long gaps and unusual activity, and email the weekly report.
- **App categories.** Work, neutral and non-work apps, set for each role.
- **Trends.** Compare weeks, teams and departments.
- **Shift scheduling and calendars.** Custom and changing shifts, linked to Outlook or Google Calendar.
- **App health.** Show laptops where the app is out of date, stopped or not sending data.

## Never build

Keystrokes · webcam · microphone · screenshots · screen recording · live screen viewing · message or email content · personal files · full web addresses or search queries · hidden mode · facial recognition · automatic productivity scores · website blocking
