# Run from C:\kitchen-ledger. Commits the new work in logical steps (skips empty ones).
function C($msg, $paths) {
  git add -- $paths
  git diff --cached --quiet
  if ($LASTEXITCODE -ne 0) { git commit -q -m $msg; Write-Host "committed: $msg" } else { Write-Host "skipped: $msg" }
}
C "Add sales model, validation and endpoint with overselling protection" @("server/src/models/Sale.js","server/src/validators/sale.js","server/src/controllers/sales.js","server/src/routes/sales.js")
C "Add owner summary using MongoDB aggregation" @("server/src/controllers/owner.js","server/src/routes/owner.js")
C "Add what-can-I-make-now capacity endpoint" @("server/src/controllers/products.js","server/src/routes/products.js")
C "Wire production, sales and owner routes" @("server/src/app.js")
C "Add Jest and Supertest API tests" @("server/tests")
C "Add React client scaffold and API helper" @("client/package.json","client/vite.config.js","client/index.html","client/src/main.jsx","client/src/api.js","client/src/styles.css","client/src/components")
C "Add Production tab" @("client/src/pages/Production.jsx")
C "Add Sales tab" @("client/src/pages/Sales.jsx")
C "Add Owner dashboard" @("client/src/pages/Owner.jsx")
C "Add tabbed app shell" @("client/src/App.jsx")
C "Write README and Code0 log template" @("README.md","docs")
git log --oneline
