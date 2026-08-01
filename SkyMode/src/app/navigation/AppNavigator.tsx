import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HomeScreen } from '../screens/HomeScreen';
import { LobbyScreen } from '../screens/LobbyScreen';
import { RoleRevealScreen } from '../screens/RoleRevealScreen';
import { NightScreen } from '../screens/NightScreen';
import { DayScreen } from '../screens/DayScreen';
import { VoteScreen } from '../screens/VoteScreen';
import { ResultScreen } from '../screens/ResultScreen';

const Stack = createNativeStackNavigator();

export const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator 
        screenOptions={{
          headerShown: false,
          animation: 'fade',
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Lobby" component={LobbyScreen} />
        <Stack.Screen name="RoleReveal" component={RoleRevealScreen} />
        <Stack.Screen name="Night" component={NightScreen} />
        <Stack.Screen name="Day" component={DayScreen} />
        <Stack.Screen name="Vote" component={VoteScreen} />
        <Stack.Screen name="Result" component={ResultScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
