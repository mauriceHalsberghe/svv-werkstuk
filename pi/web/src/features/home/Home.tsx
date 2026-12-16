import { useNavigate } from 'react-router-dom';
import './Home.css';
import { Screen } from '../../shared/screen/Screen';
import { useInput } from '../../shared/useInput';
import { ButtonHints } from '../../shared/button-hints/ButtonHints';

export function Home() {
  const navigate = useNavigate();

  useInput((action) => {
    if (action === 'a1') navigate('/createteam');
    if (action === 'a3') navigate('/login');
  });

  return (
    <Screen className="home">
      <h1 className="home__title">Kevin zoekt zijn vrienden</h1>
      <div className="home__main">
        <div className="home__item">
          <p className="home__quote">Nog geen team?</p>
          <h2 className="home__subtitle">Start nieuw spel</h2>
        </div>
        <div className="home__item">
          <p className="home__quote">Al een team?</p>
          <h2 className="home__subtitle">Speel verder</h2>
        </div>
      </div>
      <ButtonHints labels={{ a1: 'Nieuw spel', a3: 'Speel verder' }} />
    </Screen>
  );
}
