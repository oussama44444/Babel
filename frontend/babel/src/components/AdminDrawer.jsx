
import React, { useState } from 'react';
import { List, ListItem, ListItemIcon, ListItemText } from '@mui/material';
import { TbLayoutDashboard, TbUsers, TbShoppingCart, TbPlayerPlay, TbBook, TbPackage, TbFileText, TbKey, TbSettings } from 'react-icons/tb';
import logo from '../assets/44555e1c43b7ed44dd6b20f321bf2e4161e3afb5.png';

const menuItems = [
  { label: 'Dashboard', value: 'dashboard', icon: <TbLayoutDashboard /> },
  { label: 'Gestion utilisateurs', value: 'user', icon: <TbUsers /> },
  { label: 'Gestion commandes', value: 'purchase', icon: <TbShoppingCart /> },
  { label: 'Gestion vidéos', value: 'video', icon: <TbPlayerPlay /> },
  { label: 'Gestion livres', value: 'book', icon: <TbBook /> },
  { label: 'Gestion packs', value: 'pack', icon: <TbPackage /> },
  { label: 'Gestion PDF', value: 'pdf', icon: <TbFileText /> },
  { label: 'Gestion accès', value: 'access', icon: <TbKey /> },
];


const sidebarStyle = {
  position: 'fixed',
  left: 0,
  top: 0,
  height: '100vh',
  background: '#0A4DA2',
  color: '#fff',
  transition: 'width 0.2s',
  zIndex: 100,
  boxShadow: '2px 0 8px rgba(0,0,0,0.05)',
  display: 'flex',
  flexDirection: 'column',
  width: '60px',
};

const sidebarExpandedStyle = {
  ...sidebarStyle,
  width: '220px',
};

const AdminDrawer = ({ onSelect, selected = 'user' }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      style={expanded ? sidebarExpandedStyle : sidebarStyle}
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
    >
      <div className={`relative flex flex-col items-center ${expanded ? '-mt-2 md:-mt-3' : 'mt-10'}`}> 
        <div className="relative flex items-center justify-center">
          <div className={`bg-blue-200 ${expanded ? 'w-14 h-14 md:w-18 md:h-18' : 'w-10 h-10'} opacity-60 rounded-full absolute`}></div>
          <img 
            src={logo} 
            alt="Logo" 
            className={`${expanded ? 'w-24 h-24 md:w-35 md:h-35' : 'w-15 h-15'} ml-1 object-contain relative z-10`} 
          />
        </div>
      </div>
      <List style={{ flex: 1 }}>
        {menuItems.map(item => {
          const isSelected = selected === item.value;
          return (
            <ListItem
              button
              key={item.value}
              onClick={() => onSelect(item.value)}
              style={{
                padding: isSelected ? '8px 8px' : '16px 12px',
                background: isSelected ? '#eaf6fb' : 'transparent',
                borderRadius: isSelected ? 4 : 0,
                color: isSelected ? '#00b3c3' : '#fff',
                marginBottom: 4,
                marginLeft: isSelected ? 8 : 0,
                marginRight: isSelected ? 8 : 0,
                width: isSelected ? 'calc(100% - 16px)' : '100%',
                boxSizing: 'border-box',
              }}
            >
              <ListItemIcon style={{ color: isSelected ? '#00b3c3' : '#fff', minWidth: 0 }}>{item.icon}</ListItemIcon>
              {expanded && <ListItemText primary={item.label} style={{ marginLeft: 12, color: isSelected ? '#00b3c3' : '#fff' }} />}
            </ListItem>
          );
        })}
      </List>
      <div style={{ marginBottom: 16 }} />
      <List>
        <ListItem
          button
          key="parametres"
          onClick={() => onSelect('parametres')}
          style={{
            padding: selected === 'parametres' ? '8px 8px' : '16px 12px',
            background: selected === 'parametres' ? '#eaf6fb' : 'transparent',
            borderRadius: selected === 'parametres' ? 4 : 0,
            color: selected === 'parametres' ? '#00b3c3' : '#fff',
            marginBottom: 4,
            marginLeft: selected === 'parametres' ? 8 : 0,
            marginRight: selected === 'parametres' ? 8 : 0,
            width: selected === 'parametres' ? 'calc(100% - 16px)' : '100%',
            boxSizing: 'border-box',
          }}
        >
          <ListItemIcon style={{ color: selected === 'parametres' ? '#00b3c3' : '#fff', minWidth: 0 }}><TbSettings /></ListItemIcon>
          {expanded && <ListItemText primary="Paramètres" style={{ marginLeft: 12, color: selected === 'parametres' ? '#00b3c3' : '#fff' }} />}
        </ListItem>
      </List>
    </div>
  );
};

export default AdminDrawer;
