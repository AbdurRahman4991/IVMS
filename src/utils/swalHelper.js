import Swal from 'sweetalert2'

const swalHelper = {
  /**
   * Confirm before saving new data
   * @returns {Promise<boolean>}
   */
  confirmSave: async () => {
    const result = await Swal.fire({
      title: 'আপনি কি এই data save করতে চান?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'No',
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
    })
    return result.isConfirmed
  },

  /**
   * Confirm before updating existing data
   * @returns {Promise<boolean>}
   */
  confirmUpdate: async () => {
    const result = await Swal.fire({
      title: 'আপনি কি এই data update করতে চান?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'No',
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
    })
    return result.isConfirmed
  },

  /**
   * Confirm before deleting an item
   * @returns {Promise<boolean>}
   */
  confirmDelete: async () => {
    const result = await Swal.fire({
      title: 'আপনি কি এই item delete করতে চান?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'No',
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
    })
    return result.isConfirmed
  },

  /**
   * Show success message
   * @param {string} message 
   */
  success: (message = 'Data saved successfully.') => {
    Swal.fire({
      title: 'Success!',
      text: message,
      icon: 'success',
      timer: 2000,
      showConfirmButton: false
    })
  },

  /**
   * Show error message
   * @param {string} message 
   */
  error: (message = 'Something went wrong!') => {
    Swal.fire({
      title: 'Error!',
      text: message,
      icon: 'error',
    })
  },

  /**
   * Show warning message
   * @param {string} message 
   */
  warning: (message) => {
    Swal.fire({
      title: 'Warning!',
      text: message,
      icon: 'warning',
    })
  }
}

export default swalHelper
