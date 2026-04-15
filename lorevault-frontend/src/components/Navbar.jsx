import { NavLink, Link } from 'react-router-dom';

const linkClassName = ({ isActive }) =>
	`navLink${isActive ? ' navLinkActive' : ''}`;

export default function Navbar() {
	return (
		<nav className="nav">
			<div className="navInner">
				<div className="brand">
					<Link className="brandName" to="/">
						LoreVault
					</Link>
					<div className="brandTag">Your book world bible</div>
				</div>

				<div className="navLinks">
					<NavLink to="/writer" className={linkClassName}>
						Writer
					</NavLink>
					<NavLink to="/city" className={linkClassName}>
						City
					</NavLink>
					<NavLink to="/neighborhoods" className={linkClassName}>
						Neighborhoods
					</NavLink>
					<NavLink to="/characters" className={linkClassName}>
						Characters
					</NavLink>
					<NavLink to="/storylines" className={linkClassName}>
						Storylines
					</NavLink>
					<NavLink to="/timeline" className={linkClassName}>
						Timeline
					</NavLink>
					<NavLink to="/extras" className={linkClassName}>
						Extras
					</NavLink>
					<NavLink to="/links" className={linkClassName}>
						Online
					</NavLink>
				</div>
			</div>
		</nav>
	);
}
