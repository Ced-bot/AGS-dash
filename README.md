# AGS Dashboard — API Reports to Excel

AGS Dashboard is a React interface for running structured report queries and turning API responses into Excel workbooks. It brings financial, import, and participant queries into one interface instead of requiring an operator to assemble requests and format raw responses manually.

## Features

- Separate forms for financial, import, and participant queries.
- A shared form component with report-specific field configurations.
- A Node/Express proxy that forwards the authenticated requests to the reporting API.
- Excel export with readable column labels and support for workbooks with multiple sheets.

## How the code is organized

| Path | Responsibility |
|---|---|
| `frontend/src/App.js` | Coordinates query forms, results, and export actions. |
| `frontend/src/configs/` | Declares fields and initial values for each report. |
| `frontend/src/api.js` | Calls the proxy for the selected query. |
| `frontend/proxy.js` | Connects the client to the upstream reporting service. |
| `frontend/src/excel.js` | Flattens nested rows and builds Excel workbooks. |

The client uses React and Ant Design. The proxy uses Node.js and Express, and the export layer uses SheetJS.

## Local development and example

The application lives in `frontend/`; its npm manifest defines a development entry point and a frontend build script. The development entry point starts both the proxy and the React development server. The original integration requires an authorized upstream service and credentials. This checkout does not provide a self-contained public demo. Keep the development server local and do not include credentials in screenshots or fixtures.

A safe demo would return two fictional rows from a local mock, select the financial report, and check the generated worksheet's headers, row count, and values. The mock and a verified demo workbook are proposed additions, not included here.

## Next improvements

- Add a local mock and synthetic fixtures for each report type.
- Add tests for response errors and single- and multi-sheet exports.
- Replace the development proxy's permissive defaults with explicit local configuration.
- Add screenshots taken using fictional data.
