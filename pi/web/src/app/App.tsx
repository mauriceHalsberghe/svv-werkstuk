import { useEffect } from 'react';
import { startInput } from '../shared/input';
import { AppRoutes } from './routes';

export default function App() {
    useEffect(() => startInput(), []);

    return <AppRoutes />;
}