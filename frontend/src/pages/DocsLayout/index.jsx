import React from 'react';
import { Outlet } from 'react-router-dom';

const DocsLayout = () => {
  return (
    <div>
      <Outlet />
    </div>
  );
};

export default DocsLayout;
