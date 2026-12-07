import LldPage from '../../components/LldPage';
import BlockingQueueReplay from './BlockingQueueReplay';

export default function BlockingQueuePage() {
  return (
    <LldPage module="blocking-queue" title="Blocking Queue System" icon="🔄" tabs={[{ id: 'app', label: 'Backend experiment' }, { id: 'simulation', label: 'Recorded replay' }, 'diagram', 'sequence', 'design']}>
      {activeTab => (activeTab === 'simulation' || activeTab === 'app') && <BlockingQueueReplay key={activeTab} />}
    </LldPage>
  );
}
