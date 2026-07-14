import { useAuth } from '../contexts/AuthContext';

const Home = () => {
  const { user } = useAuth();
  return (
    <div>
      <h2>Bienvenue, {user?.name}</h2>
    </div>
  );
};

export default Home;
