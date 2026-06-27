import Constants from 'expo-constants';

/** Runtime config sourced from app.json `extra`. */
export const config = {
  apiBaseUrl:
    (Constants.expoConfig?.extra?.apiBaseUrl as string | undefined) ?? 'http://localhost:4000',
};
