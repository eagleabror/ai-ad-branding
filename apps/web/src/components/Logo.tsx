import { Link } from 'react-router';
import { BRAND } from '../brand.ts';

export const Logo = () => (
  <Link to="/" className="logo"><img src="/favicon.svg" alt="" width={24} height={24} /> {BRAND.name}</Link>
);
