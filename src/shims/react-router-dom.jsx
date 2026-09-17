import React, { createContext, useContext, useState, useEffect } from 'react';

const RouterContext = createContext(null);
const ParamsContext = createContext({});

export function BrowserRouter({ children }) {
  const [pathname, setPathname] = useState(window.location.pathname);

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (to) => {
    window.history.pushState(null, '', to);
    setPathname(to.split('?')[0]);
    window.scrollTo(0, 0); // Automatic scroll-to-top on route change
  };

  return (
    <RouterContext.Provider value={{ pathname, navigate }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useLocation() {
  const context = useContext(RouterContext);
  if (!context) throw new Error('useLocation must be used within BrowserRouter');
  return { pathname: context.pathname, search: window.location.search };
}

export function useNavigate() {
  const context = useContext(RouterContext);
  if (!context) throw new Error('useNavigate must be used within BrowserRouter');
  return context.navigate;
}

export function useParams() {
  return useContext(ParamsContext) || {};
}

export function useSearchParams() {
  const [search, setSearch] = useState(window.location.search);

  useEffect(() => {
    const handlePop = () => setSearch(window.location.search);
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  const searchParams = new URLSearchParams(search);

  const setSearchParams = (nextInit) => {
    let nextSearch = '';
    if (typeof nextInit === 'string') {
      nextSearch = nextInit.startsWith('?') ? nextInit : `?${nextInit}`;
    } else if (nextInit instanceof URLSearchParams) {
      nextSearch = `?${nextInit.toString()}`;
    } else if (typeof nextInit === 'object' && nextInit !== null) {
      const sp = new URLSearchParams();
      Object.entries(nextInit).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') sp.set(k, v);
      });
      const str = sp.toString();
      nextSearch = str ? `?${str}` : '';
    }
    const newUrl = `${window.location.pathname}${nextSearch}`;
    window.history.pushState(null, '', newUrl);
    setSearch(nextSearch);
  };

  return [searchParams, setSearchParams];
}

export function Link({ to, children, className, ...props }) {
  const { navigate } = useContext(RouterContext);
  
  const handleClick = (e) => {
    // If command/control click, open in new tab
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    navigate(to);
  };

  return (
    <a href={to} onClick={handleClick} className={className} {...props}>
      {children}
    </a>
  );
}

export function NavLink({ to, children, className, activeClassName = 'active', ...props }) {
  const { pathname } = useLocation();
  const isActive = pathname === to || (to !== '/' && pathname.startsWith(to));
  const combinedClass = [className, isActive ? activeClassName : ''].filter(Boolean).join(' ');

  return (
    <Link to={to} className={combinedClass} {...props}>
      {children}
    </Link>
  );
}

export function Routes({ children }) {
  const { pathname } = useLocation();
  const routes = React.Children.toArray(children);
  
  let match = null;
  let wildcardMatch = null;

  for (const route of routes) {
    if (route.type !== Route) continue;
    const { path } = route.props;

    if (path === pathname) {
      match = (
        <ParamsContext.Provider value={{}} key={path}>
          {route}
        </ParamsContext.Provider>
      );
      break;
    }

    // Basic dynamic route matching (e.g. /blog/:slug)
    if (path.includes(':')) {
      const pathParts = path.split('/').filter(Boolean);
      const urlParts = pathname.split('/').filter(Boolean);
      if (pathParts.length === urlParts.length) {
        let isMatch = true;
        const extractedParams = {};
        for (let i = 0; i < pathParts.length; i++) {
          if (pathParts[i].startsWith(':')) {
            const paramName = pathParts[i].slice(1);
            extractedParams[paramName] = decodeURIComponent(urlParts[i]);
          } else if (pathParts[i] !== urlParts[i]) {
            isMatch = false;
            break;
          }
        }
        if (isMatch) {
          match = (
            <ParamsContext.Provider value={extractedParams} key={path}>
              {route}
            </ParamsContext.Provider>
          );
          break;
        }
      }
    }

    if (path === '*') {
      wildcardMatch = (
        <ParamsContext.Provider value={{}} key="*">
          {route}
        </ParamsContext.Provider>
      );
    }
  }

  return match || wildcardMatch || null;
}

export function Route({ element }) {
  return element;
}
