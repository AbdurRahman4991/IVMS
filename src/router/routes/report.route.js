const reportView = () => import('../../views/reports/ReportFilterView.vue')

const reportMeta = (title) => ({
  title: `${title} - Aman Group Ltd.`,
  requiresAuth: true,
  permission: 'tsProcurement',
  action: 'readOnly'
})

const createReportRoute = (path, name, title, reportKey = 'default', aliases = []) => ({
  path,
  name,
  component: reportView,
  props: {
    title,
    reportKey
  },
  alias: aliases,
  meta: reportMeta(title)
})

export default [
  createReportRoute('/supplier-list-reports', 'supplierListReports', 'Supplier List Reports', 'supplierList', ['/supplier-list-rports']),
  createReportRoute('/list-of-items-reports', 'listOfItemsReports', 'List Of Items Reports', 'listOfItems'),
  createReportRoute('/stack-receive-summary-reports', 'stackReceiveSummaryReports', 'Stack Receive Summary Reports'),
  createReportRoute('/issue-list-reports', 'issueListReports', 'Issue List Reports'),
  createReportRoute('/item-ledger-reports', 'itemLedgerReports', 'Item Ledger Reports'),
  createReportRoute('/pending-pr-list-reports', 'pendingPrListReports', 'Pending PR List Reports'),
  createReportRoute('/pr-list-reports', 'prListReports', 'PR List Reports'),
  createReportRoute('/pr-register-reports', 'prRegisterReports', 'PR Register Reports'),
  createReportRoute('/item-current-stock-reports', 'itemCurrentStockReports', 'Item Current Stock Reports'),
  createReportRoute('/item-current-stock-with-price-reports', 'itemCurrentStockWithPriceReports', 'Item Current Stock With Price Reports'),
  createReportRoute('/party-wise-statement-reports', 'partyWiseStatementReports', 'Party Wise Statement Reports')
]
