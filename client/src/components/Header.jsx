// Nicholas Kulju
import storeLogo from '../assets/store.png';
import './Header.css';

const Header = ({ username }) => {
    return (
        <header className='header'>
            <h1>
                <img
                    src={storeLogo}
                    alt="Store logo, moon and stars"
                    width="100"
                    height="100"
                />
                Lunalia
            </h1>

            <p>For all your magical wants</p>

            {username && (
                <p className="welcome-message">
                    Welcome, {username}!
                </p>
            )}
        </header>
    );
};

export default Header;
