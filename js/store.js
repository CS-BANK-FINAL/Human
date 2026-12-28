/* ==========================================================================
   Persistent LocalStorage Store — Introduction to Law & Human Rights (NMU)
   Safe in-memory fallback when localStorage is unavailable.
   ========================================================================== */

(function () {
  var STORAGE_KEY = 'hr_bank_nmu_v1';

  function defaultState() {
    return {
      theme: 'light',
      mistakes: {}
    };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return defaultState();
      return {
        theme: parsed.theme === 'dark' ? 'dark' : 'light',
        mistakes: parsed.mistakes && typeof parsed.mistakes === 'object' ? parsed.mistakes : {}
      };
    } catch (e) {
      return defaultState();
    }
  }

  var state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore quota / privacy mode errors cleanly
    }
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
  }

  window.HRStore = {
    getTheme: function () {
      return state.theme;
    },

    setTheme: function (theme) {
      state.theme = theme === 'dark' ? 'dark' : 'light';
      applyTheme(state.theme);
      saveState();
      return state.theme;
    },

    toggleTheme: function () {
      return this.setTheme(state.theme === 'dark' ? 'light' : 'dark');
    },

    getMistake: function (id) {
      return state.mistakes[id] || null;
    },

    recordWrong: function (id) {
      var existing = state.mistakes[id];
      var record = {
        id: id,
        wrongCount: existing ? existing.wrongCount + 1 : 1,
        streak: 0,
        lastMissedAt: Date.now(),
        mastered: false,
        masteredAt: null
      };
      state.mistakes[id] = record;
      saveState();
      return record;
    },

    recordCorrectInMistakes: function (id) {
      var existing = state.mistakes[id];
      if (!existing || existing.mastered) {
        return { record: existing || null, justMastered: false };
      }

      var nextStreak = Math.min(2, (existing.streak || 0) + 1);
      var justMastered = nextStreak >= 2;
      var updated = {
        id: existing.id,
        wrongCount: existing.wrongCount,
        streak: nextStreak,
        lastMissedAt: existing.lastMissedAt,
        mastered: justMastered,
        masteredAt: justMastered ? Date.now() : null
      };
      state.mistakes[id] = updated;
      saveState();
      return { record: updated, justMastered: justMastered };
    },

    removeMistake: function (id) {
      if (state.mistakes[id]) {
        delete state.mistakes[id];
        saveState();
        return true;
      }
      return false;
    },

    getActiveMistakes: function () {
      var list = [];
      for (var id in state.mistakes) {
        if (Object.prototype.hasOwnProperty.call(state.mistakes, id)) {
          var rec = state.mistakes[id];
          if (rec && !rec.mastered) {
            list.push(rec);
          }
        }
      }
      list.sort(function (a, b) {
        if (b.wrongCount !== a.wrongCount) return b.wrongCount - a.wrongCount;
        if (a.streak !== b.streak) return a.streak - b.streak;
        return (b.lastMissedAt || 0) - (a.lastMissedAt || 0);
      });
      return list;
    },

    getMasteredMistakes: function () {
      var list = [];
      for (var id in state.mistakes) {
        if (Object.prototype.hasOwnProperty.call(state.mistakes, id)) {
          var rec = state.mistakes[id];
          if (rec && rec.mastered) {
            list.push(rec);
          }
        }
      }
      list.sort(function (a, b) {
        return (b.masteredAt || 0) - (a.masteredAt || 0);
      });
      return list;
    },

    getMostMissed: function () {
      var active = this.getActiveMistakes();
      if (active.length > 0) return active[0];
      var all = [];
      for (var id in state.mistakes) {
        if (Object.prototype.hasOwnProperty.call(state.mistakes, id)) {
          if (state.mistakes[id]) all.push(state.mistakes[id]);
        }
      }
      if (all.length === 0) return null;
      all.sort(function (a, b) {
        if (b.wrongCount !== a.wrongCount) return b.wrongCount - a.wrongCount;
        return (b.lastMissedAt || 0) - (a.lastMissedAt || 0);
      });
      return all[0];
    },

    clearAllMistakes: function () {
      state.mistakes = {};
      saveState();
    }
  };
})();
