export const getTransactionApprovalValue = (row = {}) => row.isApproved
  ?? row.IsApproved
  ?? row.is_approved
  ?? row.approved
  ?? row.Approved
  ?? row.approvalStatus
  ?? row.ApprovalStatus
  ?? row.approval_status
  ?? null

export const getTransactionApprovalText = (status) => {
  const text = String(status ?? '').toLowerCase()
  if (status === 0 || status === '0' || status === false || status === 'false' || text.includes('pending')) return 'Pending'
  if (status === 1 || status === '1' || status === true || status === 'true' || (text.includes('approved') && !text.includes('partial'))) return 'Fully Approved'
  if (status === 2 || status === '2' || text.includes('partial')) return 'Partially Approved'
  if (text.includes('reject')) return 'Rejected'
  if (text.includes('no approval flow') || text.includes('no approval')) return 'No Approval Flow'
  if (text.includes('cancel')) return 'Cancelled'
  return 'N/A'
}

export const getTransactionApprovalClass = (status, variant = 'default') => {
  const text = String(status ?? '').toLowerCase()
  const isPending = status === 0 || status === '0' || status === false || status === 'false' || text.includes('pending')
  const isApproved = status === 1 || status === '1' || status === true || status === 'true' || (text.includes('approved') && !text.includes('partial'))
  const isPartial = status === 2 || status === '2' || text.includes('partial')
  const isRejected = text.includes('reject')
  const isCancelled = text.includes('cancel')

  if (variant === 'po') {
    if (isPending) return 'bg-orange-100 text-orange-600 border border-orange-200'
    if (isApproved) return 'bg-green-100 text-green-700 border border-green-200'
    if (isPartial) return 'bg-blue-100 text-blue-700 border border-blue-200'
    if (isRejected || isCancelled) return 'bg-red-50 text-red-500 border border-red-100'
    return 'bg-gray-100 text-gray-500 border border-gray-200'
  }

  if (isPending) return 'bg-orange-100 text-orange-600'
  if (isApproved) return 'bg-green-100 text-green-600'
  if (isPartial) return 'bg-blue-100 text-blue-700'
  if (isRejected || isCancelled) return 'bg-red-100 text-red-600'
  return 'bg-blue-100 text-blue-600'
}

export const getTransactionApprovalBadgeClass = (status, variant = 'default') => [
  getTransactionApprovalClass(status, variant),
  variant === 'po'
    ? 'inline-flex items-center justify-center max-w-full whitespace-normal leading-tight px-2 py-0.5 rounded text-[10px] uppercase font-black'
    : 'px-2 py-0.5 rounded text-[10px] font-bold uppercase',
]
