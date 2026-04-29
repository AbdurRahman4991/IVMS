import { useValidationRules } from '@/composables/useValidationRules'

const { required, selectRequired } = useValidationRules()

export const issueReturnRules = {
  ir_ref: [required('Please enter reference IR no')],
  status: [selectRequired('Please select status')],
  doc_status:   [selectRequired('Please select status')],
  sr_no: [required('Please enter requisition no')],
  date: [required('Please select date')],
  cancel_reason: [required('Please enter cancel reason')],
  adjustment_no: [required('Please enter adjustment no')],
  mrr_no: [required('Please enter MRR no')],
  supplier_id: [selectRequired('Please select supplier')],
  InvSupplierId: [selectRequired('Please select supplier')],
  pr_no: [required('Please enter PR no')],
  is_elisted: [selectRequired('Please select if supplier is elisted')],
  name: [{ required: true, message: 'Name is required', trigger: 'blur' }],
  type: [{ required: true, message: 'Type is required', trigger: 'change' }],
  code: [{ required: true, message: 'Code is required', trigger: 'blur' }],
  warehouse_id: [{ required: true, message: 'Warehouse is required', trigger: 'change' }],
  rack_type_id: [{ required: true, message: 'Rack Type is required', trigger: 'change' }],
  warehouse_type_id: [{ required: true, message: 'Warehouse Type is required', trigger: 'change' }],
  quantity: [{ required: true, message: 'Quantity is required', trigger: 'blur' }],
  po_no: [{ required: true, message: 'PO No is required', trigger: 'blur' }],
  start_date: [{ required: true, message: 'Start Date is required', trigger: 'change' }],
  module_id: [{ required: true, message: 'Module name is required', trigger: 'change' }],
  qc_no: [{ required: true, message: 'QC Ref No is required', trigger: 'blur' }],
  rmId: [{ required: true, message: 'Module is required', trigger: 'change' }],
  rDisplayName: [{ required: true, message: 'Display name is required', trigger: 'blur' }],
  rResourceName: [{ required: true, message: 'Resource name is required', trigger: 'blur' }],
  cmnGroupId: [selectRequired('Please select company group')],



}
