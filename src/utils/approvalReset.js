import commonApprovalService from '@/services/commonApprovalService'

const firstValue = (row = {}, keys = []) => {
  for (const key of keys) {
    const value = row?.[key]
    if (value !== null && value !== undefined && value !== '') return value
  }
  return null
}

export const markRejectedItemEdited = (itemForm = {}) => {
  itemForm.wasRejected = true
  itemForm.approvalResetRequired = true
}

export const buildApprovalResetFields = (item = {}) => ({
  approvalResetRequired: !!item.approvalResetRequired,
  wasRejected: !!item.wasRejected,
})

export const resetEditedRejectedItems = async (type, transactionId, items = []) => {
  if (!transactionId) return

  const resetItems = items.filter(item => item.approvalResetRequired)
  if (!resetItems.length) return

  await Promise.all(resetItems.map(item => {
    const transactionDetailsPKId = firstValue(item, [
      'id', 'Id',
      'detailId', 'DetailId',
      'transactionDetailId', 'TransactionDetailId',
      'transactionDetailsPKId', 'TransactionDetailsPKId',
      'transactionDetailsPkid', 'TransactionDetailsPkid',
    ])

    if (!transactionDetailsPKId) return Promise.resolve()

    return commonApprovalService.resetEditedRejectedItem({
      type,
      transactionId,
      transactionDetailsPKId,
    })
  }))
}
