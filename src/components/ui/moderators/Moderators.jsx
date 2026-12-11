import { useRef } from 'react';
import ModeratorsTable from './ModeratorsTable';
import AddButton from '../shared/addButton/AddButton';
import '../donors/donors.css';

const Moderators = () => {
  const tableRef = useRef(null);

  return (
    <div className="mt-2 mx-4">
      <div className="page-title-row">
        <h1>Moderators</h1>
        <AddButton label="New moderator" onClick={() => tableRef.current?.handleAdd()} />
      </div>
      <ModeratorsTable ref={tableRef} />
    </div>
  );
};

export default Moderators;
