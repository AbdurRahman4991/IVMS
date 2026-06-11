const reportView = () => import('../../views/reports/ReportFilterView.vue')
const dynamicReportView = () => import('../../views/reports/DynamicReportPage.vue')
const reportConfigurationView = () => import('../../views/reports/ReportConfigurationView.vue')

const reportMeta = (title) => ({
  title: `${title} - Aman Group Ltd.`,
  requiresAuth: true,
  permission: '',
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
  createReportRoute('/reports', 'reports', 'Reports', 'supplierList', ['/report']),
  {
    path: '/reports/:reportCode',
    name: 'dynamicReport',
    component: dynamicReportView,
    meta: reportMeta('Dynamic Report')
  },
  {
    path: '/report-configurations',
    name: 'reportConfigurations',
    component: reportConfigurationView,
    meta: {
      title: 'Report Configuration - Aman Group Ltd.',
      requiresAuth: true
    }
  },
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
  createReportRoute('/party-wise-statement-reports', 'partyWiseStatementReports', 'Party Wise Statement Reports'),
  {
    path: '/procurement-item-detail-report',
    name: 'procurementItemDetailReport',
    component: () => import('../../views/reports/ProcurementItemDocumentDetailReport.vue'),
    meta: {
      title: 'Procurement Item Detail Report - Aman Group Ltd.',
      requiresAuth: true,
      permission: 'procurementItemDetailReport'
    }
  }
]
