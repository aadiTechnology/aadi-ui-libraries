# Aadi Reusable UI NPM Libraries & Tenant-Based Configuration Architecture

**Document type:** Architecture reference for Claude Code agents\
**Status:** Proposed baseline\
**Scope:** Multi-tenant, multi-product web and mobile platform\
**Primary stack:** React + TypeScript + Material UI for Web; React
Native + Expo + TypeScript for Mobile

------------------------------------------------------------------------

## 1. Purpose

Build a shared, versioned NPM ecosystem that allows Aadi Technology to
develop multiple SaaS products using reusable Web and Mobile UI
components, shared design tokens, platform SDKs, and tenant-aware
configuration.

The same component implementation should be reused across products and
tenants. Products and tenants may configure approved appearance, layout,
behaviour, and localization options without copying or forking component
code.

The architecture must also support Claude Code agents by making
component discovery, documentation, and implementation predictable and
lightweight.

### Core principles

1.  Build once, reuse across products.
2.  Separate Web and Mobile component implementations.
3.  Share design tokens and design decisions across platforms.
4.  Configure components through typed, documented APIs.
5.  Resolve configuration using platform, product, tenant, and user
    settings.
6.  Keep authorization and feature entitlements on the server; UI
    visibility is not security.
7.  Prefer composition and configuration over tenant-specific forks.
8.  Version packages independently or through a governed release
    process.
9.  Every reusable component must have tests, examples, accessibility
    guidance, and documentation.
10. Claude agents must search the registry before creating a new
    component or service.

------------------------------------------------------------------------

## 2. Recommended NPM package catalogue

Use the `@aadi` scope. Package names below are proposed and can be
adjusted to match the existing repository and package registry.

  ----------------------------------------------------------------------------
  Package                      Purpose                 Dependencies / Notes
  ---------------------------- ----------------------- -----------------------
  `@aadi/design-tokens`        Platform-neutral        No UI framework
                               colors, typography,     dependency
                               spacing, radii,         
                               elevations,             
                               breakpoints, z-index    
                               and motion tokens       

  `@aadi/theme-engine`         Theme schema,           Depends on design
                               validation, inheritance tokens
                               and runtime theme       
                               resolution              

  `@aadi/web-ui`               Reusable React web      React, TypeScript, MUI
                               components              adapter or MUI

  `@aadi/mobile-ui`            Reusable React Native   React Native,
                               components              Expo-compatible APIs

  `@aadi/icons`                Approved icon names and Keep icon API
                               cross-platform icon     consistent across
                               mapping                 platforms

  `@aadi/forms`                Form schema, validation Platform adapters may
                               adapters and shared     render Web or Mobile
                               field metadata          fields

  `@aadi/data-grid`            Reusable Web data grid, Web-first; mobile uses
                               filtering, sorting,     list/card patterns
                               selection and           
                               pagination              

  `@aadi/charts`               Standard chart wrappers Platform-specific
                               and KPI visualizations  renderers

  `@aadi/tenant-config`        Tenant/product/user     Must not own
                               configuration types,    authorization decisions
                               client and cache        
                               contracts               

  `@aadi/platform-sdk`         Product integration     Typed API client
                               with identity, tenant   
                               context, entitlements   
                               and platform APIs       

  `@aadi/shared-services`      Client adapters for     Credentials remain
                               document, email, LLM,   server-side
                               notifications, calendar 
                               and storage services    

  `@aadi/localization`         Locale resolution,      Integrate with chosen
                               translation helpers,    i18n library
                               date/number/currency    
                               formatting              

  `@aadi/testing`              Shared test utilities,  Development dependency
                               fixtures, mocks and     
                               accessibility helpers   

  `@aadi/component-registry`   Machine-readable        Can initially be JSON
                               component metadata and  files in the monorepo
                               discovery APIs          
  ----------------------------------------------------------------------------

### Package boundaries

-   `design-tokens` must not depend on React, MUI, or React Native.
-   `theme-engine` resolves configuration but does not render UI.
-   `web-ui` and `mobile-ui` must not import each other.
-   Shared business rules and schemas belong in framework-neutral
    packages where practical.
-   `platform-sdk` exposes typed platform contracts; it must not embed
    privileged secrets.
-   `shared-services` exposes safe client interfaces. Email, LLM, push
    provider and storage credentials must be stored and used by backend
    services, not shipped to browsers or mobile apps.
-   Avoid circular dependencies. Document and enforce a dependency
    direction.

------------------------------------------------------------------------

## 3. Reusable Web UI component catalogue

Suggested package: `@aadi/web-ui`

  -----------------------------------------------------------------------
  Category                Components              Priority
  ----------------------- ----------------------- -----------------------
  Application layout      `AppShell`,             P0
                          `PageLayout`,           
                          `PageHeader`,           
                          `Sidebar`,              
                          `TopNavigation`,        
                          `Footer`,               
                          `ContentContainer`,     
                          `SplitPane`             

  Navigation              `Breadcrumbs`, `Tabs`,  P0
                          `NavigationMenu`,       
                          `Stepper`,              
                          `Pagination`,           
                          `BackButton`            

  Buttons                 `Button`, `IconButton`, P0
                          `ButtonGroup`,          
                          `SplitButton`,          
                          `LinkButton`            

  Form fields             `TextField`,            P0
                          `TextArea`,             
                          `NumberField`,          
                          `PasswordField`,        
                          `EmailField`,           
                          `PhoneField`,           
                          `SearchField`           

  Selection               `Select`,               P0
                          `Autocomplete`,         
                          `MultiSelect`,          
                          `RadioGroup`,           
                          `Checkbox`, `Switch`,   
                          `ChipSelect`            

  Date and time           `DatePicker`,           P0
                          `TimePicker`,           
                          `DateTimePicker`,       
                          `DateRangePicker`,      
                          `Calendar`              

  Data display            `DataTable`,            P0
                          `DataGrid`, `List`,     
                          `TreeView`, `Card`,     
                          `Avatar`, `Badge`,      
                          `Chip`, `Tooltip`       

  Data operations         `FilterPanel`,          P0
                          `ColumnSelector`,       
                          `BulkActions`,          
                          `ExportAction`,         
                          `SortControl`           

  Feedback                `Alert`, `Toast`,       P0
                          `Snackbar`, `Dialog`,   
                          `ConfirmDialog`,        
                          `ProgressBar`,          
                          `Skeleton`,             
                          `StatusIndicator`       

  Overlay                 `Modal`, `Drawer`,      P1
                          `Popover`, `Menu`,      
                          `ContextMenu`           

  Files and documents     `FileUpload`,           P0
                          `MultiFileUpload`,      
                          `FilePreview`,          
                          `DocumentViewer`,       
                          `ImageUploader`,        
                          `AttachmentList`        

  Rich content            `RichTextEditor`,       P1
                          `MarkdownEditor`,       
                          `HtmlContentViewer`     

  Search                  `GlobalSearch`,         P0
                          `SearchBox`,            
                          `AdvancedSearch`,       
                          `SavedSearches`         

  Dashboard               `KpiCard`,              P1
                          `MetricCard`,           
                          `DashboardGrid`,        
                          `ChartContainer`        

  Charts                  `BarChart`,             P1
                          `LineChart`,            
                          `PieChart`, `AreaChart` 

  Authentication UI       `LoginForm`,            P0
                          `ForgotPasswordForm`,   
                          `ResetPasswordForm`,    
                          `OtpInput`,             
                          `UserProfile`           

  Access administration   `RoleSelector`,         P0
  UI                      `PermissionMatrix`,     
                          `UserAccessSelector`,   
                          `FeatureAccessEditor`   

  Communication           `NotificationBell`,     P1
                          `NotificationList`,     
                          `CommentBox`,           
                          `ActivityTimeline`      

  Calendar and scheduling `CalendarView`,         P1
                          `EventCalendar`,        
                          `EventForm`,            
                          `CalendarToolbar`,      
                          `AgendaView`            

  Localization            `LanguageSelector`,     P1
                          `LocalizedDate`,        
                          `CurrencyDisplay`,      
                          `NumberDisplay`         

  Utility states          `EmptyState`,           P0
                          `ErrorState`,           
                          `LoadingState`,         
                          `NoDataState`,          
                          `OfflineBanner`         
  -----------------------------------------------------------------------

**Web component requirements**

-   Responsive layouts and keyboard accessibility.
-   Consistent focus, hover, disabled, loading and error states.
-   Typed props and documented defaults.
-   Controlled and uncontrolled patterns only where justified.
-   Server-side pagination/filtering support for large datasets.
-   Data grid must support column definitions and render slots without
    requiring product-specific forks.
-   Avoid putting product business rules inside generic components.

------------------------------------------------------------------------

## 4. Reusable Mobile UI component catalogue

Suggested package: `@aadi/mobile-ui`

  ---------------------------------------------------------------------------
  Category                Components                  Priority
  ----------------------- --------------------------- -----------------------
  Application layout      `ScreenContainer`,          P0
                          `SafeAreaContainer`,        
                          `AppHeader`,                
                          `ScrollContainer`,          
                          `KeyboardAwareContainer`    

  Navigation              `BottomTabNavigation`,      P0
                          `DrawerNavigation`,         
                          `BackButton`,               
                          `ScreenHeader`              

  Buttons                 `PrimaryButton`,            P0
                          `SecondaryButton`,          
                          `IconButton`,               
                          `FloatingActionButton`      

  Form fields             `TextInput`, `NumberInput`, P0
                          `PasswordInput`,            
                          `EmailInput`, `PhoneInput`, 
                          `SearchInput`               

  Selection               `Select`, `MultiSelect`,    P0
                          `RadioGroup`, `Checkbox`,   
                          `Switch`, `Picker`          

  Date and time           `DatePicker`, `TimePicker`, P0
                          `DateTimePicker`,           
                          `Calendar`                  

  Data display            `Card`, `ListItem`,         P0
                          `Avatar`, `Badge`, `Chip`,  
                          `Divider`, `Accordion`      

  Data operations         `SearchBar`, `FilterSheet`, P1
                          `SortSelector`, `LoadMore`  

  Feedback                `Toast`, `Alert`, `Dialog`, P0
                          `ConfirmDialog`,            
                          `LoadingIndicator`,         
                          `Skeleton`                  

  Overlay                 `Modal`, `BottomSheet`,     P0
                          `ActionSheet`               

  Files and media         `FilePicker`,               P1
                          `ImagePicker`,              
                          `CameraCapture`,            
                          `DocumentPreview`,          
                          `ImageViewer`,              
                          `VideoPlayer`               

  Authentication UI       `LoginScreen`,              P0
                          `OtpVerification`,          
                          `ForgotPasswordScreen`,     
                          `BiometricLogin`            

  Access UI               `RoleBasedMenu`,            P0
                          `PermissionGuard`,          
                          `UserProfile`               

  Notifications           `NotificationBell`,         P0
                          `NotificationList`,         
                          `PushNotificationHandler`   

  Location                `LocationPicker`,           P1
                          `MapView`, `GpsCapture`,    
                          `LocationTracker`           

  Scanning                `QrScanner`,                P1
                          `BarcodeScanner`,           
                          `DocumentScanner`           

  Device integration      `CameraAccess`,             P1
                          `GalleryAccess`,            
                          `ContactPicker`,            
                          `DeviceInfo`                

  Calendar                `CalendarView`,             P1
                          `EventList`, `EventForm`    

  Localization            `LanguageSelector`,         P1
                          `LocalizedDate`,            
                          `CurrencyDisplay`           

  Utility states          `EmptyState`, `ErrorState`, P0
                          `NetworkStatus`,            
                          `OfflineIndicator`          

  Charts                  `KpiCard`, `BarChart`,      P2
                          `LineChart`, `PieChart`     
  ---------------------------------------------------------------------------

**Mobile component requirements**

-   Respect safe areas, keyboard behaviour, screen readers and platform
    conventions.
-   Handle loading, error, empty, offline and permission-denied states.
-   Ask for device permissions only in response to a user action or a
    clearly explained flow.
-   Do not assume a permission has been granted.
-   Keep native device APIs behind documented adapters.
-   Provide touch targets and responsive sizing appropriate to mobile
    devices.

------------------------------------------------------------------------

## 5. Shared component contract across Web and Mobile

The Web and Mobile implementations should share design tokens,
terminology, accessibility intent, component metadata and---where
appropriate---validation schemas. They do not need identical rendering
APIs if the platforms have different interaction patterns.

Example mapping:

  Shared concept      Web implementation   Mobile implementation
  ------------------- -------------------- --------------------------------
  Primary action      `Button`             `PrimaryButton`
  Text entry          `TextField`          `TextInput`
  Selection           `Select`             `Select` / native picker
  Date selection      `DatePicker`         `DatePicker`
  Confirmation        `ConfirmDialog`      `ConfirmDialog` / action sheet
  Data collection     `DataGrid`           `List` / card list
  File selection      `FileUpload`         `FilePicker`
  Calendar            `CalendarView`       `CalendarView`
  Notification list   `NotificationList`   `NotificationList`

Do not force a desktop table interaction onto a small mobile screen.
Preserve consistent data meaning and design language while using
platform-appropriate presentation.

------------------------------------------------------------------------

## 6. Tenant-aware configuration architecture

### 6.1 Configuration layers

Resolve configuration in this order, with later layers overriding
permitted values from earlier layers:

1.  **Platform defaults** --- Aadi-wide design tokens and safe component
    defaults.
2.  **Product defaults** --- Product-specific defaults, such as CRM or
    ERP navigation and terminology.
3.  **Tenant overrides** --- Tenant branding, layout and allowed
    component preferences.
4.  **User preferences** --- Individual preferences such as theme mode,
    density, language or preferred calendar view.

The resolved configuration is consumed by the UI providers and
components.

Important: This precedence applies to presentation and user-experience
preferences only. Security permissions, product entitlements, data
access, and service credentials must be independently enforced by
trusted backend services. A tenant or user must never be able to grant
themselves additional authorization through UI configuration.

### 6.2 Configuration categories

  -----------------------------------------------------------------------
  Category                Example settings        Typical owner
  ----------------------- ----------------------- -----------------------
  Branding                Logo, favicon, brand    Tenant Admin
                          name, primary and       
                          secondary colors        

  Theme                   Light/dark/system mode, Tenant Admin / User
                          approved theme          

  Typography              Approved font family,   Super Admin / Tenant
                          scale and weight        Admin

  Layout                  Sidebar/top navigation, Tenant Admin / User
                          density, default        
                          sidebar state           

  Component defaults      Table density, page     Tenant Admin
                          size, button variant,   
                          card style              

  Localization            Default language, date  Tenant Admin / User
                          format, week start,     
                          timezone, currency      

  Product experience      Enabled navigation      Product Admin, subject
                          entries and             to entitlements
                          product-specific labels 

  User preferences        Personal theme mode,    User
                          table density, calendar 
                          view                    

  Accessibility           Contrast mode, reduced  Platform / User
                          motion, text scaling    
  -----------------------------------------------------------------------

### 6.3 Configuration ownership

  ------------------------------------------------------------------------------
  Setting               Super Admin  Product Admin   Tenant Admin           User
  -------------- ------------------ -------------- -------------- --------------
  Publish                       Yes             No             No             No
  platform                                                        
  design tokens                                                   

  Register                      Yes             No             No             No
  approved                                                        
  components                                                      

  Define allowed                Yes             No             No             No
  component                                                       
  variants                                                        

  Define product                Yes            Yes             No             No
  defaults                                                        

  Select tenant                 Yes  Within policy            Yes             No
  theme                                                           

  Upload tenant                 Yes             No            Yes             No
  logo                                                            

  Configure                     Yes  Within policy            Yes             No
  tenant layout                                                   

  Configure                     Yes  Within policy            Yes             No
  tenant                                                          
  component                                                       
  defaults                                                        

  Set personal     Support/override             No             No            Yes
  preferences                                                     

  Change roles   Platform authority        Product   As delegated             No
  and                                 authority as                
  permissions                            delegated                

  Change product                Yes   As delegated             No             No
  entitlements                                                    

  Configure                     Yes             No     No, unless             No
  provider                                             explicitly 
  credentials                                           delegated 
                                                        through a 
                                                   secure backend 
                                                         workflow 
  ------------------------------------------------------------------------------

------------------------------------------------------------------------

## 7. Example tenant configuration

Illustrative TypeScript contract. Refine and validate this schema before
production use.

``` ts
export type ThemeMode = 'light' | 'dark' | 'system';
export type Density = 'compact' | 'comfortable' | 'spacious';

export interface AadiTenantUiConfig {
  tenantId: string;
  productId: string;
  schemaVersion: number;

  branding?: {
    name?: string;
    logoUrl?: string;
    faviconUrl?: string;
  };

  theme?: {
    mode?: ThemeMode;
    primaryColor?: string;
    secondaryColor?: string;
    fontFamily?: string;
    borderRadius?: number;
  };

  layout?: {
    navigationMode?: 'sidebar' | 'top';
    sidebarDefaultCollapsed?: boolean;
    contentWidth?: 'standard' | 'wide' | 'full';
  };

  components?: {
    DataTable?: {
      density?: Density;
      pageSize?: number;
      allowColumnSelection?: boolean;
      allowExport?: boolean;
    };
    Button?: {
      size?: 'small' | 'medium' | 'large';
      shape?: 'rounded' | 'square' | 'pill';
    };
    Calendar?: {
      defaultView?: 'month' | 'week' | 'day' | 'agenda';
      weekStartsOn?: 0 | 1 | 6;
    };
  };

  localization?: {
    defaultLanguage?: string;
    dateFormat?: string;
    timeFormat?: '12h' | '24h';
    timezone?: string;
    currency?: string;
  };
}
```

Example configuration:

``` ts
const tenantConfig: AadiTenantUiConfig = {
  tenantId: 'tenant-001',
  productId: 'school-erp',
  schemaVersion: 1,

  branding: {
    name: 'Example School',
    logoUrl: '/tenant-assets/logo.svg',
  },

  theme: {
    mode: 'light',
    primaryColor: '#1565C0',
    secondaryColor: '#00897B',
    fontFamily: 'Roboto',
    borderRadius: 8,
  },

  layout: {
    navigationMode: 'sidebar',
    sidebarDefaultCollapsed: false,
    contentWidth: 'wide',
  },

  components: {
    DataTable: {
      density: 'compact',
      pageSize: 25,
      allowColumnSelection: true,
      allowExport: true,
    },
    Button: {
      size: 'medium',
      shape: 'rounded',
    },
    Calendar: {
      defaultView: 'month',
      weekStartsOn: 1,
    },
  },

  localization: {
    defaultLanguage: 'en',
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '12h',
    timezone: 'Asia/Kolkata',
    currency: 'INR',
  },
};
```

Do not trust a tenant ID supplied only by the client. Resolve the
authenticated user's tenant and product access from trusted
identity/session context on the backend. The client may receive the
resolved configuration after authorization.

------------------------------------------------------------------------

## 8. Runtime component usage

The UI provider should expose the resolved theme and component
configuration.

Illustrative Web API:

``` tsx
import { AadiProvider, DataTable, Button } from '@aadi/web-ui';

function StudentsPage() {
  return (
    <AadiProvider
      theme={resolvedTheme}
      componentConfig={resolvedComponentConfig}
    >
      <Button>New Student</Button>
      <DataTable columns={columns} rows={students} />
    </AadiProvider>
  );
}
```

Illustrative Mobile API:

``` tsx
import { AadiMobileProvider, PrimaryButton, ListItem } from '@aadi/mobile-ui';

function StudentsScreen() {
  return (
    <AadiMobileProvider
      theme={resolvedTheme}
      componentConfig={resolvedComponentConfig}
    >
      <PrimaryButton>New Student</PrimaryButton>
      <ListItem title="Student Name" />
    </AadiMobileProvider>
  );
}
```

These are proposed API examples, not existing implemented exports.
Agents must verify actual package exports and types before using them.

------------------------------------------------------------------------

## 9. Tenant configuration service

The platform should provide a backend-managed configuration service.

### Responsibilities

-   Store platform, product, tenant and user configuration separately.
-   Validate updates against a versioned JSON Schema or equivalent typed
    validation.
-   Enforce who can read and update each configuration scope.
-   Merge configuration according to the defined precedence.
-   Reject unknown keys and unsupported component variants.
-   Support configuration schema migrations.
-   Cache resolved configuration with safe invalidation.
-   Record audit events for administrative changes.
-   Return only public UI configuration to Web and Mobile clients.
-   Support preview/draft configuration before publishing.

### Suggested API contract

  -----------------------------------------------------------------------------------------
  Method                  Endpoint                                  Purpose
  ----------------------- ----------------------------------------- -----------------------
  GET                     `/platform/ui-config`                     Get platform defaults
                                                                    for authorized admin

  GET                     `/products/{productId}/ui-config`         Get product defaults

  GET                     `/tenants/{tenantId}/ui-config`           Get tenant
                                                                    configuration, with
                                                                    authorization

  PUT                     `/tenants/{tenantId}/ui-config`           Update tenant
                                                                    configuration

  GET                     `/me/ui-preferences`                      Get current user's
                                                                    preferences

  PUT                     `/me/ui-preferences`                      Update current user's
                                                                    preferences

  GET                     `/ui-config/resolved`                     Get resolved
                                                                    client-safe
                                                                    configuration for
                                                                    current session

  POST                    `/tenants/{tenantId}/ui-config/preview`   Validate and preview
                                                                    draft configuration

  POST                    `/tenants/{tenantId}/ui-config/publish`   Publish an approved
                                                                    configuration
  -----------------------------------------------------------------------------------------

Endpoint names are proposals. Adapt them to the existing Control Plane
API conventions.

### Suggested storage model

  -----------------------------------------------------------------------
  Table                               Important fields
  ----------------------------------- -----------------------------------
  `platform_ui_config`                `id`, `schema_version`,
                                      `config_json`, `updated_at`,
                                      `updated_by`

  `product_ui_config`                 `product_id`, `schema_version`,
                                      `config_json`, `updated_at`,
                                      `updated_by`

  `tenant_ui_config`                  `tenant_id`, `product_id`,
                                      `schema_version`, `config_json`,
                                      `status`, `updated_at`,
                                      `updated_by`

  `user_ui_preferences`               `user_id`, `product_id`,
                                      `preferences_json`, `updated_at`

  `ui_config_audit`                   `id`, `scope`, `scope_id`,
                                      `action`, `before_json`,
                                      `after_json`, `actor_id`,
                                      `created_at`
  -----------------------------------------------------------------------

Use the existing platform's tenant isolation strategy and database
conventions. Do not create duplicate tenant identity or authorization
models.

------------------------------------------------------------------------

## 10. Component registry for Product Definition and Claude agents

Create a machine-readable registry so Product Owner, BA, architecture
and development agents can discover reusable UI components.

Suggested record:

``` json
{
  "name": "DataTable",
  "package": "@aadi/web-ui",
  "version": "^1.0.0",
  "platform": ["web"],
  "category": "data-display",
  "description": "Displays structured records with sorting, filtering and pagination.",
  "configurableProperties": [
    "density",
    "pageSize",
    "allowColumnSelection",
    "allowExport"
  ],
  "dependencies": ["@aadi/design-tokens"],
  "documentation": "docs/components/data-table.md",
  "status": "approved"
}
```

Maintain a separate registry entry for the Mobile list/card equivalent.
The registry should also record:

-   Component status: proposed, in development, approved, deprecated.
-   Supported package and peer dependency versions.
-   Props and events.
-   Tenant-configurable properties and allowed values.
-   Accessibility requirements.
-   Required shared services, if any.
-   Permission or entitlement dependencies (as references, not as UI
    enforcement).
-   Example usage and test coverage.
-   Replacement or migration guidance for deprecated components.

### Feature definition workflow

When a new product feature is defined:

1.  Extract the UI needs from the feature specification.
2.  Search the component registry.
3.  Identify matching Web and Mobile components.
4.  Identify configurable properties and any gaps.
5.  Search the shared service registry for document, email, LLM,
    notification, calendar or other requirements.
6.  Identify platform APIs and permissions required.
7.  Reuse existing components where they satisfy the requirement.
8.  Raise a reusable component enhancement request if a genuine gap
    exists.
9.  Only create a new component after confirming no suitable existing
    component or composition exists.
10. Include package names, versions and configuration requirements in
    the feature's technical design.

------------------------------------------------------------------------

## 11. Shared service configuration and credentials

Shared services may include:

-   Document and file management.
-   Email delivery.
-   LLM providers.
-   Mobile push notifications.
-   Calendar integration.
-   Object storage.
-   SMS or messaging providers, if approved.

Super Admin configures provider credentials and global defaults through
a secure Control Plane workflow. Products consume service APIs or SDK
adapters.

**Security requirements**

-   Never bundle provider API keys, SMTP passwords, private keys, or
    service-account secrets in NPM packages.
-   Never expose provider credentials in browser/mobile configuration
    responses.
-   Store secrets in a server-side secrets manager or encrypted
    server-side credential store.
-   Expose only safe capabilities and public settings to clients.
-   Enforce tenant/product entitlements and quotas on the backend.
-   Audit credential creation, rotation and access.
-   Use tenant-specific credentials only when explicitly supported by
    the service's security and commercial model.

------------------------------------------------------------------------

## 12. Claude Code agent rules

Add the following rules to the shared repository's `CLAUDE.md` or
relevant skills.

### Mandatory rules

1.  Before creating a UI component, search `registry/components.json`
    and package documentation.
2.  Before implementing a shared service, search the service registry
    and `@aadi/shared-services`.
3.  Reuse approved NPM packages; do not copy their source into product
    repositories.
4.  Do not create product-specific variants by forking shared
    components.
5.  If an existing component lacks a required capability, document the
    gap and propose a backward-compatible enhancement.
6.  All new reusable components require typed props, documentation,
    examples, unit tests and accessibility checks.
7.  All tenant-configurable properties must be explicitly declared in
    the schema with defaults and allowed values.
8.  Do not allow arbitrary CSS, executable scripts or unvalidated
    component names in tenant configuration.
9.  Never use UI visibility as authorization. Enforce access on the
    backend.
10. Never put provider credentials in client-side code, NPM packages or
    tenant UI configuration.
11. Check package compatibility and lockfile changes before
    implementation.
12. Run relevant package tests and product build after changes.
13. Do not silently introduce breaking changes. Follow semantic
    versioning and migration guidance.
14. Record any missing registry entry or undocumented component as an
    architecture task.

### Suggested Claude skills

  -----------------------------------------------------------------------
  Skill                               Responsibility
  ----------------------------------- -----------------------------------
  `aadi-component-discovery`          Search component registry and
                                      identify reuse candidates

  `aadi-feature-reuse-analysis`       Map feature requirements to
                                      components and shared services

  `aadi-web-ui-development`           Implement Web features using
                                      approved packages

  `aadi-mobile-ui-development`        Implement Mobile features using
                                      approved packages

  `aadi-tenant-config-development`    Add or modify tenant configuration
                                      safely

  `aadi-shared-service-integration`   Integrate approved platform
                                      services

  `aadi-component-authoring`          Create or enhance reusable
                                      components

  `aadi-ui-quality`                   Run accessibility, visual, unit and
                                      integration checks
  -----------------------------------------------------------------------

Keep skills concise and use progressive disclosure: agents should load
detailed component documentation only when relevant rather than
injecting the entire UI catalogue into every task.

------------------------------------------------------------------------

## 13. Governance, versioning and quality gates

### Versioning

Use semantic versioning:

-   Patch: bug fixes with no API changes.
-   Minor: backward-compatible features and new optional configuration.
-   Major: breaking API or configuration schema changes.

Pin or constrain approved versions in product applications and commit
lockfiles. Use automated dependency update pull requests and
compatibility tests.

### Quality gates for each package

-   TypeScript type checking.
-   Unit and component tests.
-   Accessibility checks.
-   Storybook or equivalent interactive examples for Web components.
-   Mobile device/simulator validation for Mobile components.
-   Theme and tenant configuration tests.
-   Responsive and localization tests.
-   Package build and publish validation.
-   Dependency and security scanning.
-   Backward-compatibility checks.

### Required configuration tests

Test at least:

1.  No tenant override: platform/product defaults work.
2.  Tenant override: only permitted values are applied.
3.  User preference: overrides permitted tenant presentation defaults.
4.  Invalid value: rejected or safely falls back; never breaks the
    application.
5.  Unknown key: rejected.
6.  Missing configuration service: safe default UI renders.
7.  Configuration schema version change: migration or compatibility
    behaviour is tested.
8.  Unauthorized tenant access: backend rejects the request.
9.  Entitlement disabled: backend blocks the capability even if a client
    attempts to display it.
10. Cache invalidation: published changes become visible within the
    defined propagation target.

------------------------------------------------------------------------

## 14. Suggested implementation phases

  ------------------------------------------------------------------------------
  Phase                   Deliverable             Acceptance criteria
  ----------------------- ----------------------- ------------------------------
  1                       Package foundation and  Monorepo, build pipeline,
                          design tokens           package conventions and token
                                                  definitions

  2                       Web UI P0 components    Forms, buttons, navigation,
                                                  tables, dialogs and utility
                                                  states

  3                       Theme engine and tenant Validated
                          configuration schema    platform/product/tenant/user
                                                  configuration resolution

  4                       Tenant configuration    Secure CRUD, preview, publish,
                          backend and admin UI    audit and cache invalidation

  5                       Mobile UI P0 components Core mobile controls,
                                                  navigation, forms and feedback

  6                       Shared services and     Typed client APIs; server-side
                          platform SDK            credential handling

  7                       Component and service   Machine-readable metadata and
                          registry                feature reuse workflow

  8                       Claude agent            CLAUDE.md, skills, discovery
                          integration             and reuse checks

  9                       First product           Web and Mobile product use
                          integration             packages and tenant
                                                  configuration

  10                      Hardening and rollout   Compatibility, security,
                                                  accessibility, performance and
                                                  documentation gates
  ------------------------------------------------------------------------------

Prioritize a thin end-to-end slice before implementing the entire
catalogue: one Web product screen and one Mobile screen using the same
design tokens, a tenant override, and a user preference.

------------------------------------------------------------------------

## 15. Decisions to confirm during detailed design

The following are open implementation decisions, not assumptions:

1.  Whether the monorepo uses pnpm workspaces, Nx, Turborepo, or the
    existing Aadi repository standard.
2.  Whether Web components use MUI directly or an Aadi abstraction over
    MUI.
3.  Which React Native component primitives and navigation libraries are
    standardized.
4.  Which i18n and schema-validation libraries are standardized.
5.  Whether packages are published to GitHub Packages, npm private
    registry, or another approved registry.
6.  Whether configuration is cached in the platform backend, client, or
    both, and the invalidation target.
7.  Which tenant settings are allowed to vary by product.
8.  Whether tenant branding assets are stored in the existing
    document/object-storage service.
9.  How product-specific permissions and entitlements map to the
    existing Control Plane.
10. Which first product will serve as the reference implementation.

------------------------------------------------------------------------

## 16. Definition of done

The architecture is ready for production adoption when:

-   Web and Mobile packages build and publish successfully.
-   Shared design tokens are consumed by both platforms.
-   Platform, product, tenant and user configuration resolve
    deterministically.
-   Tenant administrators can preview and publish approved preferences.
-   Invalid and unauthorized configuration changes are rejected.
-   Sensitive credentials remain server-side.
-   Component and service registries are available to Product Definition
    and Claude agents.
-   Claude agents reuse existing packages instead of duplicating
    components.
-   At least one product has integrated the shared Web and Mobile
    packages.
-   Automated tests cover configuration inheritance, tenant isolation,
    permissions and component behaviour.
-   Package versioning, release notes and migration guidance are
    documented.

**Architecture principle to preserve:** Build each reusable capability
once, expose it through a governed NPM package or platform API,
configure its presentation per product and tenant, and personalize
permitted preferences per user---without duplicating component code or
weakening backend security.
