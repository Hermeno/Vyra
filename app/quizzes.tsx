import React from 'react';
import { Text, View } from 'react-native';

export default function QuizzesScreen() {
  return (
    <View style={{ flex: 1, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', paddingTop: 40 }}>
      <View>
        <Text style={{ fontSize: 20, fontWeight: '700' }}>Quizzes</Text>
        <Text style={{ marginTop: 8, color: '#666' }}>Aqui estarão os quizzes.</Text>
      </View>
    </View>
  );
}
