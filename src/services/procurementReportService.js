import api from "../plugins/axios";

/**
 * Procurement Report Service
 */
const procurementReportService = {
  /**
   * Search Procurement Item Document Details
   */
  searchProcurementItemDetails(payload) {
    return api.post("inventory/reports/procurement-item-document-details/search", payload);
  }
};

export default procurementReportService;
