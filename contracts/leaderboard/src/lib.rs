#![no_std]

use soroban_sdk::{contract, contractimpl, contracttype, Address, Env, Symbol, Vec};

#[contracttype]
enum Key {
    Best(Address, Symbol),
    Top(Symbol),
}

#[contract]
pub struct Leaderboard;

#[contractimpl]
impl Leaderboard {
    pub fn submit(env: Env, player: Address, planet: Symbol, ms: u32) {
        player.require_auth();
        let storage = env.storage().persistent();
        let best_key = Key::Best(player.clone(), planet.clone());
        let top_key = Key::Top(planet.clone());
        let previous: Option<u32> = storage.get(&best_key);
        if previous.is_none_or(|old| ms < old) {
            storage.set(&best_key, &ms);
            let mut board = Self::top(env.clone(), planet);
            if let Some(old) = previous {
                if let Some(index) = board.first_index_of((player.clone(), old)) {
                    board.remove(index);
                }
            }
            // Existing ties keep their order. Personal bests survive eviction.
            let index = board.iter().take_while(|(_, t)| *t <= ms).count() as u32;
            if index < 10 {
                board.insert(index, (player, ms));
                if board.len() > 10 {
                    board.pop_back();
                }
                storage.set(&top_key, &board);
            }
        }
        let ttl = env.storage().max_ttl().min(1_000_000);
        storage.extend_ttl(&best_key, ttl, ttl);
        storage.extend_ttl(&top_key, ttl, ttl);
        env.storage().instance().extend_ttl(ttl, ttl);
    }

    pub fn top(env: Env, planet: Symbol) -> Vec<(Address, u32)> {
        env.storage().persistent().get(&Key::Top(planet)).unwrap_or(Vec::new(&env))
    }

    pub fn best(env: Env, player: Address, planet: Symbol) -> Option<u32> {
        env.storage().persistent().get(&Key::Best(player, planet))
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use soroban_sdk::{symbol_short, testutils::Address as _, vec};

    #[test]
    fn ranking() {
        let env = Env::default();
        env.mock_all_auths();
        let client = LeaderboardClient::new(&env, &env.register(Leaderboard, ()));
        let bridge = symbol_short!("bridge");
        let fuel = symbol_short!("fuel");
        let a = Address::generate(&env);
        let b = Address::generate(&env);
        assert_eq!(client.best(&a, &bridge), None);
        assert!(client.top(&bridge).is_empty());
        client.submit(&a, &bridge, &25);
        client.submit(&b, &bridge, &25);
        client.submit(&b, &bridge, &32);
        assert_eq!(client.top(&bridge), vec![&env, (a.clone(), 25), (b.clone(), 25)]);
        client.submit(&b, &bridge, &13);
        client.submit(&a, &fuel, &9);
        assert_eq!(client.top(&bridge), vec![&env, (b.clone(), 13), (a.clone(), 25)]);
        assert_eq!(client.best(&b, &bridge), Some(13));
        assert_eq!(client.top(&fuel), vec![&env, (a, 9)]);
    }

    #[test]
    fn keeps_personal_bests_outside_top_ten() {
        let env = Env::default();
        env.mock_all_auths();
        let client = LeaderboardClient::new(&env, &env.register(Leaderboard, ()));
        let planet = symbol_short!("gift");
        let slow = Address::generate(&env);
        client.submit(&slow, &planet, &100);
        for ms in (10..21).rev() {
            client.submit(&Address::generate(&env), &planet, &ms);
        }
        assert_eq!(client.best(&slow, &planet), Some(100));
        client.submit(&slow, &planet, &60);
        assert_eq!(client.best(&slow, &planet), Some(60));
        client.submit(&slow, &planet, &9);
        let top = client.top(&planet);
        assert_eq!(top.len(), 10);
        assert_eq!(top.get(0), Some((slow, 9)));
        assert_eq!(top.get(9).unwrap().1, 18);
    }

    #[test]
    fn requires_player_auth() {
        let env = Env::default();
        let client = LeaderboardClient::new(&env, &env.register(Leaderboard, ()));
        assert!(client.try_submit(&Address::generate(&env), &symbol_short!("birth"), &10).is_err());
    }
}
