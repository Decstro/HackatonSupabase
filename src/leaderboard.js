
import { supabase } from './supabase.js';

export async function getOrCreateUser(username) {
    if (!supabase) return null;

    // Check if user exists
    const { data: existingUser, error: fetchError } = await supabase
        .from('users')
        .select('*')
        .eq('username', username)
        .single();

    if (existingUser) {
        return existingUser;
    }

    // Create new user if not found
    const { data: newUser, error: insertError } = await supabase
        .from('users')
        .insert([{ username, total_wins: 0, total_losses: 0 }])
        .select()
        .single();

    if (insertError) {
        console.error('Error creating user:', insertError);
        return null;
    }

    return newUser;
}

export async function fetchLeaderboard() {
    if (!supabase) return [];

    const { data, error } = await supabase
        .from('users')
        .select('username, total_wins, total_losses')
        .order('total_wins', { ascending: false })
        .limit(10);

    if (error) {
        console.error('Error fetching leaderboard:', error);
        return [];
    }

    return data.map(user => ({
        user_id: user.username,
        wins: user.total_wins,
        losses: user.total_losses
    }));
}

export async function saveMatch(username, playerChoice, systemChoice, result) {
    if (!supabase) return;

    // Save individual round result
    const { error: matchError } = await supabase
        .from('matches')
        .insert([
            {
                user_id: username,
                player_choice: playerChoice,
                system_choice: systemChoice,
                result: result
            }
        ]);

    if (matchError) {
        console.error('Error saving match:', matchError);
    }
}

export async function updateMatchStats(username, isWin) {
    if (!supabase) return;

    const { data: user } = await supabase
        .from('users')
        .select('total_wins, total_losses')
        .eq('username', username)
        .single();

    if (user) {
        const updates = isWin
            ? { total_wins: user.total_wins + 1 }
            : { total_losses: user.total_losses + 1 };

        const { error: updateError } = await supabase
            .from('users')
            .update(updates)
            .eq('username', username);

        if (updateError) {
            console.error('Error updating user stats:', updateError);
        }
    }
}

export function renderLeaderboard(leaderboardData) {
    const tbody = document.getElementById('leaderboard-body');
    tbody.innerHTML = '';

    if (leaderboardData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4">No hay datos aún</td></tr>';
        return;
    }

    leaderboardData.forEach((entry, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
      <td>${index + 1}</td>
      <td>${entry.user_id}</td>
      <td>${entry.wins}</td>
      <td>${entry.losses}</td>
    `;
        tbody.appendChild(tr);
    });
}
