// Lab 8: loading, empty and error were three bare <p> tags in every list, worded
// differently each time. One component gives them a consistent look and voice.
export default function StateMessage({ icon, title, children, tone, actions }) {
  return <section className={tone === 'error' ? 'state state--error' : 'state'}
    role={tone === 'error' ? 'alert' : 'status'}>
    {icon && <p className="state__icon" aria-hidden="true">{icon}</p>}
    {title && <h2 className="state__title">{title}</h2>}
    {children}
    {actions && <div className="state__actions">{actions}</div>}
  </section>;
}
