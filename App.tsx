import 'react-native-gesture-handler';
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SetupScreen } from './src/screens/SetupScreen';
import { FocusScreen } from './src/screens/FocusScreen';
import { DoneScreen } from './src/screens/DoneScreen';

export type RootStackParamList = {
  Setup: undefined;
  Focus: {
    taskName: string;
    durationSeconds: number;
  };
  Done: {
    taskName: string;
    durationSeconds: number;
    didComplete: boolean;
  };
};

const Stack = createStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer>
        <StatusBar style="light" />
        <Stack.Navigator
          initialRouteName="Setup"
          screenOptions={{
            headerShown: false,
            cardStyle: { backgroundColor: '#0A0A0A' },
            gestureEnabled: false,
            animation: 'fade',
          }}
        >
          <Stack.Screen name="Setup" component={SetupScreen} />
          <Stack.Screen name="Focus" component={FocusScreen} />
          <Stack.Screen name="Done" component={DoneScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}
