/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { AccreditationApp } from './accreditation/AccreditationApp';
import type { ERPWorkspace } from './accreditation/types';
import { IQACApp } from './iqac/IQACApp';
import { ThemeProvider } from './context/ThemeContext';

export default function App() {
  const [workspace, setWorkspace] = useState<ERPWorkspace>('accreditation');

  return (
    <ThemeProvider applyToDocument={workspace === 'accreditation'}>
      {workspace === 'accreditation' ? (
        <AccreditationApp
          workspace={workspace}
          onSwitchWorkspace={setWorkspace}
        />
      ) : (
        <IQACApp
          workspace={workspace}
          onSwitchWorkspace={setWorkspace}
        />
      )}
    </ThemeProvider>
  );
}
