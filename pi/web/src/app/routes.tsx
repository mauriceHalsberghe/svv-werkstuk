import { Route, Routes } from 'react-router-dom';
import { Intro } from '../features/intro/Intro';
import { Cables } from '../features/task-1-cables/Cables';
import { Birdhouses } from '../features/task-2-birdhouses/Birdhouses';
import { Hill } from '../features/task-3-hill/Hill';
import { Home } from '../features/home/Home';
import { CreateTeam } from '../features/team/CreateTeam';
import { Login } from '../features/team/Login';
import { TeamBadge } from '../shared/team-badge/TeamBadge';
import { TeamProgressTracker } from '../shared/TeamProgressTracker';

export function AppRoutes() {
    return (
        <>
            <TeamProgressTracker />
            <TeamBadge />
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/home" element={<Home />} />
                <Route path="/createteam" element={<CreateTeam />} />
                <Route path="/login" element={<Login />} />
                <Route path="/intro" element={<Intro />} />
                <Route path="/cables" element={<Cables status="idle" />} />
                <Route path="/birdhouses" element={<Birdhouses status='idle' />} />
                <Route path="/hill" element={<Hill />} />
                <Route path="*" element={<Home />} />
            </Routes>
        </>
    );
}