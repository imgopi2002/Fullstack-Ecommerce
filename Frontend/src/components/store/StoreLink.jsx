import { Link } from 'react-router-dom';

/** A router link that becomes plain text in preview mode, so the admin preview can't navigate away from the editor. */
export default function StoreLink({ preview, to, children, ...rest }) {
  if (preview) return <span {...rest}>{children}</span>;
  return (
    <Link to={to} {...rest}>
      {children}
    </Link>
  );
}
