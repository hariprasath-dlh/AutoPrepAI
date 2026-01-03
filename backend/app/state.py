class AgentState:
    """
    Shared state across all agents.
    This makes the system autonomous and stateful.
    """

    def __init__(self):
        self.raw_df = None
        self.cleaned_df = None
        self.feature_df = None

        self.profile_report = {}
        self.cleaning_log = []
        self.feature_log = []

        self.metrics_before = {}
        self.metrics_after = {}
