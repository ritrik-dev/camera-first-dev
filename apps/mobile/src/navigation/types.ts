import type { NavigatorScreenParams } from '@react-navigation/native';

export type RootTabParamList = {
  Feed: undefined;
  Capture: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<RootTabParamList>;
  DraftTray: undefined;
};
