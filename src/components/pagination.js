import ScrollLeft from '../assets/scroll-left.svg'
import ScrollRight from '../assets/scroll-right.svg'

export function Pagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize = 10,
  setCurrentPage,
}) {
  const generatePageNumbers = () => {
    const pageNumbers = []
    const maxPagesToShow = 3

    if (totalPages <= maxPagesToShow) {
      for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i)
      }
    } else {
      let startPage = Math.max(1, currentPage - Math.floor(maxPagesToShow / 2))
      const endPage = Math.min(totalPages, startPage + maxPagesToShow - 1)

      if (endPage - startPage + 1 < maxPagesToShow) {
        startPage = Math.max(1, endPage - maxPagesToShow + 1)
      }

      if (startPage > 1) {
        pageNumbers.push(1, '...')
      }

      for (let i = startPage; i <= endPage; i++) {
        pageNumbers.push(i)
      }

      if (endPage < totalPages) {
        pageNumbers.push('...', totalPages)
      }
    }

    return pageNumbers
  }

  const handlePageClick = (pageNumber) => {
    if (typeof pageNumber === 'number') {
      setCurrentPage(pageNumber)
      window.scrollTo(0, 0)
    }
  }

  if (totalItems === 0) return <></>

  const pageNumbers = generatePageNumbers()

  return (
    <div className="flex justify-end pt-7 pb-12">
      {pageNumbers.length > 1 && (
        <div className="flex items-center">
          <button
            onClick={() => handlePageClick(currentPage - 1)}
            className="pagination-nav hover:bg-stone-100 disabled:opacity-50 disabled:hover:bg-transparent focus:outline-none rounded-l border border-[var(--color-border)] bg-[var(--color-surface)]"
            disabled={currentPage === 1}
          >
            <img src={ScrollLeft} alt="" />
          </button>
          <div className="flex">
            {pageNumbers.map((pageNumber, index) => (
              <button
                key={index}
                onClick={() => handlePageClick(pageNumber)}
                className={`pagination-page py-[7px] px-[10px] text-xs border border-[var(--color-border)] border-l-0 first:border-l focus:outline-none
                ${
                  pageNumber === currentPage
                    ? 'bg-[var(--color-accent)] text-white border-[var(--color-accent)] font-semibold'
                    : 'bg-[var(--color-surface)] text-[var(--color-text)] hover:bg-[var(--color-bg)]'
                }`}
                disabled={pageNumber === '...'}
              >
                {pageNumber}
              </button>
            ))}
          </div>
          <button
            onClick={() => handlePageClick(currentPage + 1)}
            className="pagination-nav hover:bg-stone-100 disabled:opacity-50 disabled:hover:bg-transparent focus:outline-none rounded-r border border-[var(--color-border)] border-l-0 bg-[var(--color-surface)]"
            disabled={currentPage === totalPages}
          >
            <img src={ScrollRight} alt="" />
          </button>
        </div>
      )}
    </div>
  )
}

export default Pagination
