# Power BI Configuration

Details on Power BI setup, requirements, and limitations.

## Account Requirements

### What Works with Free Power BI

- ✅ Viewing reports in the workspace
- ✅ Basic embedding (with limitations)
- ✅ Exporting visual data
- ✅ API access via user sign-in (delegated)

### What Requires Pro or Premium

- ⚠️ Sharing reports with others
- ⚠️ Embedding for external users (Premium)
- ⚠️ Higher API rate limits
- ⚠️ Some advanced visual types

**Recommendation:** Start with Free tier for development. Upgrade to Pro ($10/month) if you need to share or have higher usage.

## Workspace Setup

### Creating a Workspace

1. Go to [Power BI](https://app.powerbi.com)
2. Click **Workspaces** → **Create a workspace**
3. Name it (e.g., "BIbuddy Dev")
4. Click **Save**

### Adding Sample Reports

For testing, you can use Power BI's sample reports:

1. Click **+ New** → **Report**
2. Choose **Try a sample dataset**
3. Pick any sample (Sales, HR, etc.)
4. Save to your workspace

### Getting the Workspace ID

1. Open your workspace in Power BI
2. Look at the URL:
   ```
   https://app.powerbi.com/groups/abc123-def456-...
   ```
3. The `abc123-def456-...` part is your workspace ID

## User Sign-In (Current Implementation)

BIbuddy uses **Microsoft sign-in** so the app can embed a report using the signed-in user's access. Users must already have access to the report in Power BI.

### What’s required

- The Azure app registration must be configured as an **SPA** with the correct redirect URI(s)
- Delegated Power BI permissions (at least `Report.Read.All`, `Dataset.Read.All`, `Workspace.Read.All`)
- Tenant policies must allow user consent or admin consent must be granted

## API Limits

Power BI has rate limits on API calls:

| Tier | Requests per Hour |
|------|-------------------|
| Free | ~200 |
| Pro | ~1,000 |
| Premium | Higher |

BIbuddy caches tokens and minimizes API calls, so you should be fine unless you have very heavy usage.

## Visual Data Export

Not all visuals support data export. Here's what works:

### Supported Visuals
- Bar/Column charts
- Line charts
- Tables/Matrices
- Pie/Donut charts
- Scatter plots
- Area charts
- Combo charts

### Limited Support
- Maps (export point data only)
- KPI cards (single value)
- Gauges (single value)

### Not Supported
- Custom visuals (varies)
- R/Python visuals
- Some third-party visuals

If a visual doesn't export data, BIbuddy will still open the insights panel but may show limited analysis.

## Troubleshooting

### "User does not have access"

The signed-in user does not have access to that report. Confirm they can open it in `app.powerbi.com`.

### "Dataset not found"

This usually means the signed-in user doesn’t have access to the dataset behind the report (or the report link is incorrect).

### "Export failed"

The visual might not support data export. Try:
1. Use a table visual to test
2. Check if the visual is a custom visual
3. Verify you have the right permissions

### "Token expired"

BIbuddy refreshes tokens via MSAL, but if you see this:
1. Sign out and sign in again
2. Verify the app still has delegated Power BI permissions
3. Ensure your browser isn’t blocking third-party popups (MSAL uses a popup by default)

## Embedding Options

### Current Implementation

BIbuddy uses "User owns data" embedding (`TokenType.Aad`) where the frontend embeds using the signed-in user's access token.

### Alternative: User Authentication

If you want "App owns data" (service principal) embedding instead:
- You’ll need backend-managed Power BI auth and workspace configuration
- Users won’t need to sign in, but each customer must grant the app access

## Resources

- [Power BI REST API Docs](https://docs.microsoft.com/en-us/rest/api/power-bi/)
- [Power BI Embedded Docs](https://docs.microsoft.com/en-us/power-bi/developer/embedded/)
- [Power BI JavaScript SDK](https://github.com/Microsoft/PowerBI-JavaScript)
