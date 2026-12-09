import type {
  GhlConnectionState,
  GhlCustomField,
  GhlFieldMappingRecord,
} from '@/services/ghlRepository';

export const mockGhlConnection: GhlConnectionState = {
  connected: true,
  locationId: 'loc_northwind_hq',
  locationName: 'Northwind Labs HQ',
  lastSyncedAt: '2026-11-19T09:00:00Z',
};

export const mockGhlCustomFields: GhlCustomField[] = [
  { id: 'ghl_cf_first_name', name: 'First Name', key: 'first_name' },
  { id: 'ghl_cf_last_name', name: 'Last Name', key: 'last_name' },
  { id: 'ghl_cf_email', name: 'Email', key: 'email' },
  { id: 'ghl_cf_phone', name: 'Phone', key: 'phone' },
  { id: 'ghl_cf_resume', name: 'Resume Link', key: 'resume_link' },
  {
    id: 'ghl_cf_current_company',
    name: 'Current Company',
    key: 'current_company',
  },
  { id: 'ghl_cf_experience', name: 'Experience (Years)', key: 'experience' },
  { id: 'ghl_cf_current_ctc', name: 'Current CTC', key: 'current_ctc' },
  { id: 'ghl_cf_expected_ctc', name: 'Expected CTC', key: 'expected_ctc' },
  {
    id: 'ghl_cf_expected_salary',
    name: 'Expected Salary',
    key: 'expected_salary',
  },
  { id: 'ghl_cf_notice_period', name: 'Notice Period', key: 'notice_period' },
  {
    id: 'ghl_cf_current_location',
    name: 'Current Location',
    key: 'current_location',
  },
  { id: 'ghl_cf_portfolio', name: 'Portfolio URL', key: 'portfolio_url' },
  { id: 'ghl_cf_consent', name: 'Data Consent', key: 'data_consent' },
];

export const mockGhlMappings: GhlFieldMappingRecord[] = [];
