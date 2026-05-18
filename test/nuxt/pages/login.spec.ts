import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mountSuspended, mockNuxtImport } from '@nuxt/test-utils/runtime';
import Login from '~/pages/login.vue';

describe('Login Page Component', () => {
  beforeEach(() => {
    // Mock Supabase client
    mockNuxtImport('useSupabaseClient', () => {
      return () => ({
        auth: {
          signInWithPassword: vi.fn().mockResolvedValue({ error: null }),
          setSession: vi.fn().mockResolvedValue({ error: null }),
        },
      });
    });

    // Mock Supabase user (no user logged in)
    mockNuxtImport('useSupabaseUser', () => {
      return () => ({ value: null });
    });

    // Mock toast notification
    mockNuxtImport('useToast', () => {
      return () => ({
        add: vi.fn(),
      });
    });

    // Mock route
    mockNuxtImport('useRoute', () => {
      return () => ({
        hash: '',
        query: {},
      });
    });

    // Mock color mode
    mockNuxtImport('useColorMode', () => {
      return () => ({
        value: 'light',
        preference: 'light',
      });
    });
  });

  it('renders the login page successfully', async () => {
    const wrapper = await mountSuspended(Login);
    expect(wrapper.html()).toBeTruthy();
    expect(wrapper.html().length).toBeGreaterThan(0);
  });

  it('displays the title', async () => {
    const wrapper = await mountSuspended(Login);
    const text = wrapper.text();
    expect(text).toContain('Mini Mitsuha');
  });

  it('displays email and password fields', async () => {
    const wrapper = await mountSuspended(Login);
    const text = wrapper.text();
    expect(text).toContain('Email Address');
    expect(text).toContain('Password');
  });

  it('displays the Sign In button', async () => {
    const wrapper = await mountSuspended(Login);
    const html = wrapper.html();
    expect(html).toContain('Sign In');
  });

  it('displays the Forgot Password link', async () => {
    const wrapper = await mountSuspended(Login);
    const links = wrapper.findAll('a');
    const forgotPasswordLink = links.find(link =>
      link.text().includes('Forgot Password')
    );
    expect(forgotPasswordLink).toBeDefined();
  });
});
