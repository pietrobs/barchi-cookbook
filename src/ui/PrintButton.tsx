import '~/ui/print-button.css'

/** Screen-only shortcut to the browser's print dialog. Never printed. */
const PrintButton = () => (
  <button
    className="screen-only print-button"
    onClick={() => window.print()}
    type="button"
  >
    Imprimir / salvar PDF
  </button>
)

export default PrintButton
