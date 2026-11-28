import { useState } from 'react';
import { Login, PersonAdd, Visibility } from '@mui/icons-material';

import Button from '@/components/Button'
import Modal from '@/components/Modal'
import AuthForm from '@/forms/AuthForm';

const WelcomeModal = ({
  open,
  setOpen,
}: {
  open: boolean;
  setOpen: (newOpen: boolean) => void;
}) => {
  const [activeFormType, setActiveFormType] = useState<'signup' | 'login' | null>(null);

  return <Modal
    open={open}
    setOpen={setOpen}
  >
    {activeFormType != null && <AuthForm
      className='bg-zinc-800'
      signUp={activeFormType === 'signup'}
    />}
    {activeFormType == null && <div className='flex flex-col gap-2 items-center'>
      <div className="text-lg text-center mb-2">Are you new here?</div>
      <div className='w-full bg-zinc-900 p-2 rounded-lg flex flex-row flex-wrap items-stretch gap-2'>
        <Button
          style="secondary"
          icon={Login}
          className='grow h-20'
          onClick={() => setActiveFormType('login')}
        >
          Log in
        </Button>
        <Button
          style="primary"
          icon={PersonAdd}
          className='grow h-20'
          onClick={() => setActiveFormType('signup')}
        >
          Sign up
        </Button>
      </div>
      <Button
        style="subtle"
        onClick={() => setOpen(false)}
        icon={Visibility}
        className='grow h-12'
      >
        Continue in guest mode
      </Button>
    </div>}
  </Modal>
}

export default WelcomeModal