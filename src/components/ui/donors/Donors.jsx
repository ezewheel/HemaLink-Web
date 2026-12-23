import DonorsTable from './DonorsTable';
import usePageTitle from '../../../hooks/usePageTitle';

const Donors = () => {
  usePageTitle('Donors');
  return (
    <div className="mt-2 mx-4">
      <h1>Donors</h1>
      <DonorsTable />
    </div>
  );
};

export default Donors;
