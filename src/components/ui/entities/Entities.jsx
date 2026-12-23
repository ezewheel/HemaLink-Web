import EntitiesTable from './EntitiesTable';
import usePageTitle from '../../../hooks/usePageTitle';

const Entities = () => {
  usePageTitle('Entities');
  return (
    <div className="mt-2 mx-4">
      <h1>Entities</h1>
      <EntitiesTable />
    </div>
  );
};

export default Entities;
