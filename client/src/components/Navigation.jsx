// Nicholas Kulju
import './Navigation.css'
import { Link } from 'react-router-dom'

const Navigation = () => {
    return (
        <nav className='navigation'>
            <ul>
                <li><Link to="/">Enchanting</Link></li>
                <li><Link to="/register">SignUpForm</Link></li>
            </ul>
        </nav>
    )
}

export default Navigation;