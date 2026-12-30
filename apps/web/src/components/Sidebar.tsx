import type { ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router';
import { cn } from '../lib/cn';
import { trpc } from '../lib/trpc';
import { Avatar } from './Avatar';
import { Dropdown, DropdownItem, DropdownLabel } from './Dropdown';
import {
  IconAdmin,
  IconBilling,
  IconChevron,
  IconHome,
  IconInbox,
  IconOrgs,
  IconPlus,
  IconProfile,
  IconProjects,
  IconSettings,
  IconTeams,
} from './icons';

export type SidebarItem = {
  to: string;
  label: string;
  end?: boolean;
  icon?: ReactNode;
  badge?: number;
};

function NavItem({ item, onNavigate }: { item: SidebarItem; onNavigate?: () => void }) {
  return (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          'flex h-7 items-center gap-2 rounded-[6px] px-2 text-[13px] font-medium',
          isActive
            ? 'bg-hover text-foreground'
            : 'text-secondary hover:bg-hover hover:text-foreground',
        )
      }
    >
      <span className="text-muted">{item.icon}</span>
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
      {item.badge ? (
        <span className="rounded-full bg-accent px-1.5 text-[11px] font-medium text-accent-foreground">
          {item.badge}
        </span>
      ) : null}
    </NavLink>
  );
}

export function Sidebar({
  orgSlug,
  items,
  userName,
  isSuperAdmin,
  onLogout,
  onNavigate,
  className,
}: {
  orgSlug?: string;
  items: SidebarItem[];
  userName?: string;
  isSuperAdmin?: boolean;
  onLogout?: () => void;
  onNavigate?: () => void;
  className?: string;
}) {
  const navigate = useNavigate();
  const orgsQuery = trpc.organization.listMine.useQuery(undefined, {
    enabled: Boolean(userName),
  });
  const orgQuery = trpc.organization.get.useQuery(
    { organizationSlug: orgSlug ?? '' },
    { enabled: Boolean(orgSlug) },
  );
  const projectsQuery = trpc.project.list.useQuery(
    { organizationSlug: orgSlug ?? '' },
    { enabled: Boolean(orgSlug) },
  );
  const teamsQuery = trpc.team.list.useQuery(
    { organizationSlug: orgSlug ?? '' },
    { enabled: Boolean(orgSlug) },
  );

  const currentOrgName = orgQuery.data?.name ?? 'Workgrid';

  return (
    <aside
      className={cn(
        'flex h-full w-[var(--sidebar-width)] shrink-0 flex-col bg-sidebar text-secondary',
        className,
      )}
    >
      <div className="px-2 pt-2">
        {userName ? (
          <Dropdown
            align="left"
            className="w-full"
            triggerClassName="h-8 w-full justify-start gap-2 px-1.5"
            label={
              <>
                <Avatar name={currentOrgName} size="sm" />
                <span className="min-w-0 flex-1 truncate text-left text-[13px] font-medium text-foreground">
                  {currentOrgName}
                </span>
                <IconChevron className="text-muted" />
              </>
            }
          >
            <DropdownLabel>Workspaces</DropdownLabel>
            {orgsQuery.data?.map((membership) => (
              <DropdownItem
                key={membership.id}
                onClick={() => {
                  navigate(`/orgs/${membership.organization.slug}`);
                  onNavigate?.();
                }}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Avatar name={membership.organization.name} size="sm" />
                  <span className="truncate">{membership.organization.name}</span>
                </span>
              </DropdownItem>
            ))}
            <div className="my-1 border-t border-border" />
            <DropdownItem
              onClick={() => {
                navigate('/orgs');
                onNavigate?.();
              }}
            >
              All workspaces
            </DropdownItem>
            {orgSlug ? (
              <DropdownItem
                onClick={() => {
                  navigate(`/orgs/${orgSlug}/settings`);
                  onNavigate?.();
                }}
              >
                Workspace settings
              </DropdownItem>
            ) : null}
            <DropdownItem
              onClick={() => {
                navigate('/profile');
                onNavigate?.();
              }}
            >
              Profile
            </DropdownItem>
            {isSuperAdmin ? (
              <DropdownItem
                onClick={() => {
                  navigate('/admin');
                  onNavigate?.();
                }}
              >
                Super Admin
              </DropdownItem>
            ) : null}
            {onLogout ? <DropdownItem onClick={onLogout}>Log out</DropdownItem> : null}
          </Dropdown>
        ) : (
          <NavLink
            to="/"
            className="flex h-8 items-center gap-2 px-1.5 text-[13px] font-medium text-foreground"
          >
            Workgrid
          </NavLink>
        )}
      </div>

      <nav className="mt-2 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-2 pb-3" aria-label="Primary">
        <div className="flex flex-col gap-0.5">
          {items.map((item) => (
            <NavItem key={item.to} item={item} onNavigate={onNavigate} />
          ))}
        </div>

        {orgSlug ? (
          <>
            <div>
              <div className="mb-1 flex items-center justify-between px-2">
                <p className="text-[12px] font-medium text-faint">Your projects</p>
                <NavLink
                  to={`/orgs/${orgSlug}/projects`}
                  end
                  onClick={onNavigate}
                  className="rounded-[4px] p-0.5 text-muted hover:bg-hover hover:text-foreground"
                  aria-label="All projects"
                >
                  <IconPlus />
                </NavLink>
              </div>
              <div className="flex flex-col gap-0.5">
                {projectsQuery.data?.length ? (
                  projectsQuery.data.map((project) => (
                    <NavLink
                      key={project.id}
                      to={`/orgs/${orgSlug}/projects/${project.id}`}
                      onClick={onNavigate}
                      className={({ isActive }) =>
                        cn(
                          'flex h-7 items-center gap-2 rounded-[6px] px-2 text-[13px] font-medium',
                          isActive
                            ? 'bg-hover text-foreground'
                            : 'text-secondary hover:bg-hover hover:text-foreground',
                        )
                      }
                    >
                      <span className="size-2 rounded-[2px] bg-accent" aria-hidden="true" />
                      <span className="truncate">{project.name}</span>
                    </NavLink>
                  ))
                ) : (
                  <p className="px-2 py-1 text-[12px] text-faint">No projects yet</p>
                )}
              </div>
            </div>

            <div>
              <p className="mb-1 px-2 text-[12px] font-medium text-faint">Your teams</p>
              <div className="flex flex-col gap-0.5">
                {teamsQuery.data?.length ? (
                  teamsQuery.data.map((team) => (
                    <NavLink
                      key={team.id}
                      to={`/orgs/${orgSlug}/teams/${team.id}`}
                      onClick={onNavigate}
                      className={({ isActive }) =>
                        cn(
                          'flex h-7 items-center gap-2 rounded-[6px] px-2 text-[13px] font-medium',
                          isActive
                            ? 'bg-hover text-foreground'
                            : 'text-secondary hover:bg-hover hover:text-foreground',
                        )
                      }
                    >
                      <span className="size-2 rounded-full bg-muted" aria-hidden="true" />
                      <span className="truncate">{team.name}</span>
                    </NavLink>
                  ))
                ) : (
                  <p className="px-2 py-1 text-[12px] text-faint">No teams yet</p>
                )}
              </div>
            </div>
          </>
        ) : null}
      </nav>

      {userName ? (
        <div className="border-t border-border p-2">
          <Dropdown
            align="left"
            className="w-full"
            triggerClassName="h-8 w-full justify-start gap-2 px-1.5"
            label={
              <>
                <Avatar name={userName} size="sm" />
                <span className="min-w-0 flex-1 truncate text-left text-[13px] font-medium text-foreground">
                  {userName}
                </span>
              </>
            }
          >
            <DropdownItem
              onClick={() => {
                navigate('/profile');
                onNavigate?.();
              }}
            >
              Profile
            </DropdownItem>
            {onLogout ? <DropdownItem onClick={onLogout}>Log out</DropdownItem> : null}
          </Dropdown>
        </div>
      ) : null}
    </aside>
  );
}

export const sidebarIcons = {
  home: <IconHome />,
  inbox: <IconInbox />,
  projects: <IconProjects />,
  teams: <IconTeams />,
  settings: <IconSettings />,
  billing: <IconBilling />,
  orgs: <IconOrgs />,
  admin: <IconAdmin />,
  profile: <IconProfile />,
};
