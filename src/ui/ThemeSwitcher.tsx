import themes, { type Theme } from '~/themes'
import '~/ui/theme-switcher.css'

type ThemeSwitcherProps = {
  current: Theme
  onChange: (theme: Theme) => void
}

/** Screen-only control to preview each visual identity. Never printed. */
const ThemeSwitcher = ({ current, onChange }: ThemeSwitcherProps) => (
  <aside className="screen-only switcher">
    <p className="switcher__title">Identidade visual</p>

    <div className="switcher__options">
      {themes.map(theme => (
        <button
          aria-pressed={theme.id === current.id}
          className="switcher__option"
          key={theme.id}
          onClick={() => onChange(theme)}
          type="button"
        >
          <span className="switcher__swatches">
            {theme.swatch.map(color => (
              <span
                className="switcher__swatch"
                key={color}
                style={{ background: color }}
              />
            ))}
          </span>

          <span className="switcher__labels">
            <strong>{theme.label}</strong>
            <small>{theme.description}</small>
          </span>
        </button>
      ))}
    </div>

    <button
      className="switcher__print"
      onClick={() => window.print()}
      type="button"
    >
      Imprimir / salvar PDF
    </button>
  </aside>
)

export default ThemeSwitcher
